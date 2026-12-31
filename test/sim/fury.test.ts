import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { harmOf } from "@/src/sim/help"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { runIn } from "./play"
import { HALL } from "./spells/cast"

/** What the same hit costs, with a foe there that is like this. */
const costWith = (
  kind: FoeName,
  change: Partial<Run["rooms"][0]["foes"][0]>,
) => {
  const run = runIn(HALL)
  Object.assign(run.rooms[run.at].foes[0], { kind, ...change })
  const { health } = run.hero
  hurtHero(run, 20, 0)
  return health - run.hero.health
}

describe("the fury of a boss", () => {
  it.each(["tollcrab", "eiderdowager", "hundredwight"] as const)(
    "makes all that a %s does hurt more each time that it breaks",
    (kind) => {
      const [first, second, last] = [0, 1, 2].map((cracks) =>
        costWith(kind, { cracks }),
      )
      expect(first).toBeGreaterThan(costWith("candleback", {}))
      expect(second).toBeGreaterThan(first)
      expect(last).toBeGreaterThan(second)
    },
  )

  it.each(["huffkin", "treble"] as const)(
    "comes over %s once it is alone",
    (kind) => {
      const both = costWith(kind, { isAlone: false })
      expect(costWith(kind, { isAlone: true })).toBeGreaterThan(both)
    },
  )

  it.each(Object.keys(heroes) as HeroName[])(
    "never fells a %s who is unhurt with one blow",
    (hero) => {
      for (const kind of ["eiderdowager", "hundredwight"] as const) {
        const heir = { name: "Wren", hero, quirk: "storyteller" } as const
        const run = runIn(HALL, { heir, stats: heroes[hero].stats })
        run.rooms[run.at].boldness = 1
        Object.assign(run.rooms[run.at].foes[0], { kind, cracks: 2 })
        expect(harmOf(run, kindOf(kind).touch)).toBeLessThan(run.hero.health)
      }
    },
  )

  it("ends with its owner", () => {
    const run = runIn(HALL)
    run.rooms[run.at].foes = []
    const { health } = run.hero
    hurtHero(run, 20, 0)
    expect(health - run.hero.health).toBe(costWith("candleback", {}))
  })
})
