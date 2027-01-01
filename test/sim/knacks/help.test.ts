import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { foresee } from "@/src/sim/foresee"
import { heroes } from "@/src/sim/heroes"
import { NO_HELP } from "@/src/sim/help"
import { createCloud } from "@/src/sim/flour"
import { createKnack } from "@/src/sim/knack"
import type { Run } from "@/src/sim/state"
import { fieldWith, putFoe } from "../finds/field"
import { play } from "../play"

/** How fast foes may be, for whoever wants it easier. */
const PACES = [1, 0.8, 0.6, 0.5]

const withFoe = (pace: number): { run: Run; foe: Foe } => {
  const run = fieldWith([], heroes.miller.stats)
  Object.assign(run, { ringer: { ...run.ringer, hero: "miller" } })
  run.hero.knack = createKnack("miller", run.stats)
  run.help = { ...NO_HELP, pace }
  return { run, foe: putFoe(run, 300, { kind: "biter", isStill: false }) }
}

describe.each(PACES)("with foes at %s of their pace", (pace) => {
  it.each([0, 1])(
    "a foe in flour thinks half as often, from step %s",
    (from) => {
      const { run, foe } = withFoe(pace)
      run.step = from
      if (run.hero.knack?.of !== "miller") throw new Error("This is no miller")
      const at = { x: foe.x, y: foe.y - 30, vx: 0, vy: 0 }
      run.hero.knack.clouds.push(createCloud(1, at, 5000))
      // As it winds up it is in no hurry, however impatient it is.
      foe.mood = "windup"
      foe.moodSteps = -10_000
      play(run, {}, 80)
      const thought = foe.moodSteps + 10_000
      expect(Math.abs(thought - 40 * pace)).toBeLessThanOrEqual(3)
    },
  )

  it.each([0, 1])("what comes is foreseen, from step %s", (from) => {
    const { run, foe } = withFoe(pace)
    run.step = from
    foe.mood = "windup"
    foe.moodSteps = 0
    expect(foresee(run, foe).length).toBeGreaterThan(0)
  })
})
