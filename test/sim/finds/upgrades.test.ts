import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { PLAIN_STATS, type Stats } from "@/src/sim/stats"
import { bellguard } from "@/src/sim/heroes/bellguard"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

/*
 * What a family has lit and what an heir finds do their work side by side: none
 * takes from the other, nor does anything count twice.
 */

const statsWith = (levels: Levels): Stats => {
  const stats: Stats = { ...PLAIN_STATS, ...bellguard.stats }
  for (const [name, level] of Object.entries(levels)) {
    upgrades[name as UpgradeName].change?.(stats, level)
  }
  return stats
}
const begin = (levels: Levels, finds: readonly FindName[]) =>
  fieldWith(finds, statsWith(levels))

/** Is touched by a foe that then is gone, with this much health left. */
const touchWith = (run: Run, health: number) => {
  playUntil(run, ({ freeze }) => freeze === 0)
  putFoe(run, 0)
  run.hero.health = health
  run.hero.safeSteps = 0
  const events = play(run, {}, 1)
  run.rooms[run.at].foes = []
  run.hero.safeSteps = Infinity
  return events.map((event) =>
    event.type === "find" ? event.find : event.type,
  )
}

describe("the spare egg and a spare tomorrow", () => {
  it("each get the hero up again, one after the other", () => {
    const run = begin({ spareEgg: 1 }, ["spareTomorrow"])
    const first = touchWith(run, 1)
    expect(first).toContain("hatch")
    expect(first).not.toContain("spareTomorrow")
    expect(run.ending).toBeNull()

    const second = touchWith(run, 1)
    expect(second).toContain("spareTomorrow")
    expect(second).not.toContain("hatch")
    expect(run.ending).toBeNull()

    touchWith(run, 1)
    expect(run.ending).toBe("fallen")
  })
})

describe("the spare egg and the clock that runs late", () => {
  it("hatches with as much health as ever, and the old wounds are over", () => {
    const hatched = (finds: readonly FindName[]) => {
      const run = begin({ spareEgg: 1 }, finds)
      // A wound that is still to come
      touchWith(run, run.stats.health)
      touchWith(run, 1)
      const { health } = run.hero
      play(run, {}, 300)
      return [health, run.hero.health]
    }
    expect(hatched(["lateClock"])).toEqual(hatched([]))
  })
})

type Wait = (keys: Partial<Input>, steps: number) => void

/** What two ways to hurt take from a foe, by themselves and both together. */
const compare = (
  levels: Levels,
  find: FindName,
  fight: (run: Run, wait: Wait) => void,
) => {
  const loss = (lit: Levels, finds: readonly FindName[]) => {
    const run = begin(lit, finds)
    const foe = putFoe(run, 110)
    const { x, y } = foe
    // It stays where it is, so that each has the same chance.
    const wait: Wait = (keys, steps) => {
      for (let i = 0; i < steps; i += 1) {
        playUntil(run, ({ freeze }) => freeze === 0)
        play(run, keys, 1)
        Object.assign(foe, { x, y, vx: 0, vy: 0 })
      }
    }
    for (const _ of [1, 2, 3]) fight(run, wait)
    return lossOf(foe)
  }
  const none = loss({}, [])
  return {
    lit: loss(levels, []) - none,
    found: loss({}, [find]) - none,
    both: loss(levels, [find]) - none,
  }
}

describe("the careless match", () => {
  for (const find of ["quarrelsomeKettle", "cometOnALeash"] as const) {
    it(`burns no less and no more beside ${find}`, () => {
      const { lit, found, both } = compare(
        { carelessMatch: 2 },
        find,
        (run, wait) => {
          const { x } = run.hero
          run.stats.dashes = 1
          run.hero.y -= 4 * CELL
          run.hero.isGrounded = false
          wait({}, 1)
          wait({ down: true, attack: true }, 40)
          wait({ dash: true }, 1)
          wait({}, 60)
          run.hero.x = x
        },
      )
      expect(lit).toBeGreaterThan(0)
      expect(found).toBeGreaterThan(0)
      expect(both).toBeCloseTo(lit + found)
    })
  }
})

describe("the third swing that flies on", () => {
  it("is one more hit for the metronome, and no more than that", () => {
    const swing = (_: Run, wait: Wait) => {
      wait({ attack: true }, 1)
      wait({}, 60)
    }
    const { lit, found, both } = compare(
      { partingWord: 1 },
      "threeLeggedMetronome",
      swing,
    )
    expect(lit).toBeGreaterThan(0)
    expect(found).toBeGreaterThan(0)
    expect(both).toBeCloseTo(lit + found)
  })
})
