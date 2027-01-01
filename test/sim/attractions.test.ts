import { describe, expect, it } from "vitest"
import {
  type Attraction,
  ATTRACTIONS,
  chooseAttractions,
  DRAWN,
} from "@/src/sim/attractions"
import { almanacFor, sinceOf } from "@/src/sim/almanac"
import { seedRandom } from "@/src/sim/random"

/** What one is glad of, whether it lies there or sits there. */
const PLEASURES: readonly Attraction[] = ["spells", "folk", "seller"]
const DANGERS: readonly Attraction[] = ["siege", "champions", "traps"]
const GUILD = 200

/** What the castles of a guild hold, one after the other. */
const guildOf = (seed: number, ringers: number) => {
  const castles: Attraction[][] = []
  for (let gone = 0; gone < ringers; gone += 1) {
    const keeper = { random: seedRandom(seed + gone * 977) }
    castles.push([
      ...chooseAttractions(keeper, almanacFor(gone), {
        lately: castles.at(-1),
      }),
    ])
  }
  return castles
}
const guild = guildOf(1, GUILD)
const LAST_NEW = Math.max(...ATTRACTIONS.map((name) => sinceOf("custom", name)))

describe("what a castle holds", () => {
  it("is drawn anew for each, and is never all that there is", () => {
    const later = guild.slice(LAST_NEW)
    for (const castle of later) {
      expect(new Set(castle).size).toBe(DRAWN)
    }
    expect(DRAWN).toBeLessThan(ATTRACTIONS.length / 2)
  })

  it("is something else than in the castle before", () => {
    for (let gone = LAST_NEW + 1; gone < GUILD; gone += 1) {
      const last = guild[gone - 1]
      expect(guild[gone].filter((name) => last.includes(name))).toEqual([])
    }
  })

  it("has something to fight and something to find among it", () => {
    for (const castle of guild.slice(LAST_NEW)) {
      expect(castle.some((name) => PLEASURES.includes(name))).toBe(true)
      expect(castle.some((name) => DANGERS.includes(name))).toBe(true)
    }
  })

  it("leaves none of them out for long, and none is in most castles", () => {
    const later = guild.slice(LAST_NEW)
    for (const name of ATTRACTIONS) {
      const count = later.filter((castle) => castle.includes(name)).length
      expect(count, name).toBeGreaterThan(later.length / 5)
      expect(count, name).toBeLessThan(later.length / 2)
    }
  })
})

describe("the first castles of a guild", () => {
  it("hold nothing that isn't open yet, and always what is new", () => {
    for (let seed = 0; seed < 20; seed += 1) {
      guildOf(seed, LAST_NEW + 1).forEach((castle, gone) => {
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

  it("aren't without anything, once the first of them is open", () => {
    const opens = Math.min(
      ...ATTRACTIONS.map((name) => sinceOf("custom", name)),
    )
    for (const castle of guild.slice(opens, LAST_NEW)) {
      expect(castle.length).toBeGreaterThan(0)
      expect(castle.length).toBeLessThanOrEqual(DRAWN)
    }
  })
})

describe("a run of several parts", () => {
  it("has others in each part, until none are left", () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const keeper = { random: seedRandom(seed) }
      const first = chooseAttractions(keeper, almanacFor(GUILD))
      const second = chooseAttractions(keeper, almanacFor(GUILD), {
        seen: first,
      })
      const seen = [...first, ...second]
      expect(new Set(seen).size).toBe(2 * DRAWN)
      const third = chooseAttractions(keeper, almanacFor(GUILD), { seen })
      expect(new Set([...seen, ...third]).size).toBe(ATTRACTIONS.length)
      expect(third).toHaveLength(DRAWN)
    }
  })
})
