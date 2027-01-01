import {
  chicksOf,
  feathersOf,
  nextFeather,
  placeOfFeather,
} from "@/src/session/feathers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createGuild, type Guild } from "@/src/sim/guild"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"

const names = Object.keys(upgrades) as UpgradeName[]
const allHeroes = Object.keys(heroes) as HeroName[]
const WAYS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const
/** Enough for a feather's eye, and its price below it. */
const EYE = 124

const ringersOf = (gone: readonly HeroName[]): Guild["ringers"] =>
  gone.map((hero) => ({
    name: "Wren",
    hero,
    quirk: "storyteller",
    gold: 0,
    rooms: 1,
    hasWon: false,
  }))

/** A guild for which so many of the upgrades are complete, chosen at random. */
const guildWith = (gone: readonly HeroName[], part: number, seed = 1) => {
  const guild = createGuild(seed)
  guild.ringers = ringersOf(gone)
  let turn = seed
  for (const name of names) {
    turn = (turn * 48271) % 2147483647
    const isGone = feathersOf(guild).has(name)
    if (isGone && turn / 2147483647 < part) guild.levels[name] = 2
  }
  return guild
}
const whole = guildWith(allHeroes, 1)
for (const name of names) {
  whole.levels[name] = Math.min(9, upgrades[name].levels)
}

describe("the hen", () => {
  it("has only grown a few feathers at first, and all of them in the end", () => {
    // One for each way to play, and five eggs.
    expect(feathersOf(createGuild(1)).size).toBeLessThan(13)
    expect(feathersOf(whole).size).toBe(names.length)
  })

  it("has room for each of them", () => {
    const all = names.map((name) => placeOfFeather(name))
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(EYE)
      }
    })
  })

  it("has a chick for each kind of ringer that has gone, or was bought", () => {
    const guild = createGuild(1)
    expect(chicksOf(guild)).toEqual([])
    guild.ringers = ringersOf(["miller"])
    expect(chicksOf(guild)).toEqual(["miller"])
    guild.levels.anglerComes = 1
    expect(new Set(chicksOf(guild))).toEqual(new Set(["miller", "angler"]))
    expect(chicksOf(whole)).toHaveLength(allHeroes.length)
  })

  it("can be gone through with the arrows, from anywhere to anywhere", () => {
    const guilds = [
      createGuild(1),
      guildWith(["miller"], 0.4),
      guildWith(allHeroes.slice(0, 4), 0.5, 5),
      guildWith(allHeroes.slice(3), 0.7, 9),
      whole,
    ]
    for (const guild of guilds) {
      const all = ["go", ...feathersOf(guild).keys()] as const
      for (const start of all) {
        const seen = new Set<UpgradeName | "go">([start])
        for (const from of seen) {
          for (const [right, down] of WAYS) {
            seen.add(nextFeather(guild, from, right, down, null))
          }
        }
        expect(all.filter((name) => !seen.has(name))).toEqual([])
      }
    }
  })

  it("leads from the door back to where one was", () => {
    expect(nextFeather(whole, "go", -1, 0, "porridge")).toBe("porridge")
    expect(nextFeather(whole, "go", 1, 0, "porridge")).toBe("go")
  })
})
