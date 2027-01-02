import {
  chicksOf,
  feathersOf,
  nextFeather,
  placeOfFeather,
} from "@/src/session/feathers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createLegacy, type Legacy } from "@/src/sim/legacy"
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

const familyOf = (gone: readonly HeroName[]): Legacy["family"] =>
  gone.map((hero) => ({
    name: "Wren",
    hero,
    quirk: "storyteller",
    gold: 0,
    rooms: 1,
    hasWon: false,
  }))

/** A family for which so many of the upgrades are complete, chosen at random. */
const familyWith = (gone: readonly HeroName[], part: number, seed = 1) => {
  const legacy = createLegacy(seed)
  legacy.family = familyOf(gone)
  let turn = seed
  for (const name of names) {
    turn = (turn * 48271) % 2147483647
    const isGone = feathersOf(legacy).has(name)
    if (isGone && turn / 2147483647 < part) legacy.levels[name] = 2
  }
  return legacy
}
const whole = familyWith(allHeroes, 1)
for (const name of names) {
  whole.levels[name] = Math.min(9, upgrades[name].levels)
}

describe("the hen", () => {
  it("has only grown a few feathers at first, and all of them in the end", () => {
    // One for each way to play, and five eggs.
    expect(feathersOf(createLegacy(1)).size).toBeLessThan(13)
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

  it("has a chick for each kind of heir that has gone, or was bought", () => {
    const legacy = createLegacy(1)
    expect(chicksOf(legacy)).toEqual([])
    legacy.family = familyOf(["miller"])
    expect(chicksOf(legacy)).toEqual(["miller"])
    legacy.levels.anglerComes = 1
    expect(new Set(chicksOf(legacy))).toEqual(new Set(["miller", "angler"]))
    expect(chicksOf(whole)).toHaveLength(allHeroes.length)
  })

  const families = {
    "a new family": createLegacy(1),
    "one with a second hero": familyWith(["miller"], 0.4),
    "one with a few heroes": familyWith(allHeroes.slice(0, 4), 0.5, 5),
    "one with most heroes": familyWith(allHeroes.slice(3), 0.7, 9),
    "one that has all": whole,
  }
  it.each(Object.entries(families))(
    "can be gone through with the arrows, from anywhere to anywhere, by %s",
    (_, legacy) => {
      const all = ["go", ...feathersOf(legacy).keys()] as const
      for (const start of all) {
        const seen = new Set<UpgradeName | "go">([start])
        for (const from of seen) {
          for (const [right, down] of WAYS) {
            seen.add(nextFeather(legacy, from, right, down, null))
          }
        }
        expect(all.filter((name) => !seen.has(name))).toEqual([])
      }
    },
  )

  it("leads from the door back to where one was", () => {
    expect(nextFeather(whole, "go", -1, 0, "porridge")).toBe("porridge")
    expect(nextFeather(whole, "go", 1, 0, "porridge")).toBe("go")
  })
})
