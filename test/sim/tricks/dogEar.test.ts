import { describe, expect, it } from "vitest"
import { castsOf } from "@/src/sim/conjure"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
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
    Object.assign(run, { stats: statsOf(run.heir, { dogEar: level }) })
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
    expect(ready(0)).toBe(1)
    expect(ready(1)).toBe(2)
    expect(ready(2)).toBe(3)
  })
})
