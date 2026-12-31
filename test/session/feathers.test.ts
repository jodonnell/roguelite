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
    expect(feathersOf(createLegacy(1)).size).toBeLessThan(9)
    expect(feathersOf(whole).size).toBe(names.length)
  })

  it("has room for each of them", () => {
    const all = names.map((name) => placeOfFeather(whole, name))
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(EYE)
      }
    })
  })

  it("keeps each chick where it hatched, whoever comes after it", () => {
    const [first, second, third] = allHeroes
    const before = familyWith([second, first], 0)
    const after = familyWith([second, first, second, third], 0)
    expect(chicksOf(after)).toEqual([second, first, third])
    for (const [name, place] of feathersOf(before)) {
      expect(placeOfFeather(after, name)).toEqual(place)
    }
  })

  it("can be gone through with the arrows, from anywhere to anywhere", () => {
    const families = [
      createLegacy(1),
      familyWith(["miller"], 0.4),
      familyWith(allHeroes.slice(0, 4), 0.5, 5),
      familyWith(allHeroes.slice(3), 0.7, 9),
      whole,
    ]
    for (const legacy of families) {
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
    }
  })

  it("leads from the door back to where one was", () => {
    expect(nextFeather(whole, "go", -1, 0, "porridge")).toBe("porridge")
    expect(nextFeather(whole, "go", 1, 0, "porridge")).toBe("go")
  })
})
