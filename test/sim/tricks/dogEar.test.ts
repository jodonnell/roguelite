import { describe, expect, it } from "vitest"
import { castsOf } from "@/src/sim/conjure"
import { CELL } from "@/src/sim/grid"
import { type Ringer, statsOf } from "@/src/sim/ringers"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { EMPTY, holding } from "@/test/sim/spells/cast"
import { foesOf, isFree } from "./wearing"

const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]

describe("the dog's ear", () => {
  const FLOOR = EMPTY.replace("@", "@..c")
  const reading = (level: number, picture = EMPTY) => {
    const run = holding("springCabbage", picture)
    Object.assign(run, { stats: statsOf(run.ringer, { dogEar: level }) })
    return run
  }

  it("keeps more casts of a found spell", () => {
    const ready = (level: number) => {
      const run = reading(level, FLOOR)
      for (let i = 0; i < 40; i += 1) {
        const [foe] = foesOf(run)
        Object.assign(foe, { health: 1000, x: run.hero.x + 2 * CELL })
        foe.mood = "rest"
        foe.moodSteps = -10_000
        swing(run)
      }
      return castsOf(run)
    }
    expect(ready(1)).toBe(1)
    expect(ready(2)).toBe(2)
    expect(ready(3)).toBe(3)
  })

  const setOut = (level: number, more = {}) => {
    const levels = { dogEar: level }
    const ringer: Ringer = {
      name: "Wren",
      hero: "bellguard",
      quirk: "storyteller",
    }
    const stats = statsOf(ringer, levels)
    // Nobody in so young a family finds a spell by chance.
    return startRun({
      random: 3,
      ringer,
      levels,
      stats,
      color: 0,
      gone: 2,
      ...more,
    })
  }
  const lecternsIn = ({ rooms, at }: Run) => rooms[at].lecterns

  it("has a spell wait near the hero as it sets out, for each to take", () => {
    expect(lecternsIn(setOut(0))).toEqual([])
    for (let random = 1; random < 12; random += 1) {
      const run = setOut(1, { random })
      const [lectern] = lecternsIn(run)
      expect(Math.abs(lectern.x - run.hero.x)).toBeLessThan(10 * CELL)
      Object.assign(run.hero, { x: lectern.x, y: lectern.y })
      play(run, {}, 2)
      play(run, { up: true }, 1)
      expect(castsOf(run)).toBe(1)
    }
  })

  it("lets a trunk stand there as well", () => {
    const levels = { dogEar: 1, packedTrunk: 1 }
    const run = setOut(1, { levels })
    const [bundle] = run.finds.bundles
    expect(Math.abs(lecternsIn(run)[0].x - bundle.x)).toBeGreaterThan(CELL)
  })

  it("has none wait in the next part", () => {
    const next = setOut(1, { part: 1, from: 0, before: setOut(1) })
    expect(lecternsIn(next)).toEqual([])
  })
})
