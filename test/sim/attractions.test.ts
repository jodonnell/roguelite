import { describe, expect, it } from "vitest"
import {
  type Attraction,
  ATTRACTIONS,
  chooseAttractions,
  DRAWN,
} from "@/src/sim/attractions"
import { sinceOf } from "@/src/sim/almanac"
import { seedRandom } from "@/src/sim/random"

const GIFTS: readonly Attraction[] = ["weapons", "gear", "spells"]
const DANGERS: readonly Attraction[] = ["siege", "champions", "traps"]
const FAMILY = 200

/** What the castles of a family hold, one after the other. */
const familyOf = (seed: number, heirs: number) => {
  const castles: Attraction[][] = []
  for (let gone = 0; gone < heirs; gone += 1) {
    const keeper = { random: seedRandom(seed + gone * 977) }
    castles.push([
      ...chooseAttractions(keeper, gone, { lately: castles.at(-1) }),
    ])
  }
  return castles
}
const family = familyOf(1, FAMILY)
const LAST_NEW = Math.max(...ATTRACTIONS.map((name) => sinceOf("custom", name)))

describe("what a castle holds", () => {
  it("is drawn anew for each, and is never all that there is", () => {
    const later = family.slice(LAST_NEW)
    for (const castle of later) {
      expect(new Set(castle).size).toBe(DRAWN)
    }
    expect(DRAWN).toBeLessThan(ATTRACTIONS.length / 2)
  })

  it("is something else than in the castle before", () => {
    for (let gone = LAST_NEW + 1; gone < FAMILY; gone += 1) {
      const last = family[gone - 1]
      expect(family[gone].filter((name) => last.includes(name))).toEqual([])
    }
  })

  it("has something to fight and something to find among it", () => {
    for (const castle of family.slice(LAST_NEW)) {
      expect(castle.some((name) => GIFTS.includes(name))).toBe(true)
      expect(castle.some((name) => DANGERS.includes(name))).toBe(true)
    }
  })

  it("leaves none of them out for long, and none is in most castles", () => {
    const later = family.slice(LAST_NEW)
    for (const name of ATTRACTIONS) {
      const count = later.filter((castle) => castle.includes(name)).length
      expect(count, name).toBeGreaterThan(later.length / 5)
      expect(count, name).toBeLessThan(later.length / 2)
    }
  })
})

describe("the first castles of a family", () => {
  it("hold nothing that isn't open yet, and always what is new", () => {
    for (let seed = 0; seed < 20; seed += 1) {
      familyOf(seed, LAST_NEW + 1).forEach((castle, gone) => {
        for (const name of castle) {
          expect(sinceOf("custom", name)).toBeLessThanOrEqual(gone)
        }
        const fresh = ATTRACTIONS.filter(
          (name) => sinceOf("custom", name) === gone,
        )
        expect(castle).toEqual(expect.arrayContaining(fresh))
      })
    }
  })

  it("aren't without anything, however little is open", () => {
    for (const castle of family.slice(0, LAST_NEW)) {
      expect(castle.length).toBeGreaterThan(0)
      expect(castle.length).toBeLessThanOrEqual(DRAWN)
    }
  })
})

describe("a run of several parts", () => {
  it("has others in each part, until none are left", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const keeper = { random: seedRandom(seed) }
      const first = chooseAttractions(keeper, FAMILY)
      const second = chooseAttractions(keeper, FAMILY, { seen: first })
      const seen = [...first, ...second]
      expect(new Set(seen).size).toBe(2 * DRAWN)
      const third = chooseAttractions(keeper, FAMILY, { seen })
      expect(new Set([...seen, ...third]).size).toBe(ATTRACTIONS.length)
      expect(third).toHaveLength(DRAWN)
    }
  })
})

describe("what may come again at once", () => {
  it("is a weapon that somebody has left there", () => {
    const last: Attraction[] = ["weapons", "siege", "folk"]
    const held = Array.from({ length: 100 }, (_, seed) =>
      chooseAttractions({ random: seedRandom(seed) }, FAMILY, {
        lately: last,
        isWeaponLeft: true,
      }),
    )
    const count = held.filter((castle) => castle.includes("weapons")).length
    expect(count).toBeGreaterThan(20)
    expect(count).toBeLessThan(80)
  })
})
