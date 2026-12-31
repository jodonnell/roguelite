import { describe, expect, it } from "vitest"
import { isAtTrick, TRICK } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import type { FindName } from "@/src/sim/finds"
import type { FoeName } from "@/src/sim/foes"
import { stepFinds } from "@/src/sim/finds/stepFinds"
import { hurtFoe } from "@/src/sim/hurt"
import { play } from "../play"
import { fieldWith, putFoe } from "./field"

/** A champion in the middle of winding up its trick, and a hero with a find. */
const facing = (find: FindName, kind: FoeName) => {
  const run = fieldWith([find])
  const lord = crown(putFoe(run, 240, { kind, isStill: false }))
  play(run, {}, 1)
  Object.assign(lord, { attack: TRICK, mood: "windup", moodSteps: 2 })
  lord.health = 10_000
  return { run, lord }
}
const KINDS: readonly FoeName[] = ["puddlewick", "sloshpot", "candleback"]

describe("a find against the trick of a champion", () => {
  it.each(KINDS)("doesn't have a %s clap in the middle of it", (kind) => {
    const { run, lord } = facing("jestersApplause", kind)
    const other = putFoe(run, -240, { health: 1 })
    const third = putFoe(run, -300, { isStill: false })
    hurtFoe(run, other, 10, -1)
    stepFinds(run)
    expect(third.stunSteps).toBeGreaterThan(0)
    expect(run.rooms[run.at].foes).not.toContain(other)
    expect(isAtTrick(lord)).toBe(true)
    expect(lord.stunSteps).toBe(0)
  })

  it.each(KINDS)("stings a %s, but doesn't break it off", (kind) => {
    const { run, lord } = facing("pickledBees", kind)
    run.finds.tallies.pickledBees = 9
    for (let i = 0; i < 40 && lord.health === 10_000; i += 1) {
      const { moodSteps } = lord
      play(run, {}, 1)
      expect(isAtTrick(lord)).toBe(true)
      expect(lord.moodSteps).toBeGreaterThanOrEqual(moodSteps)
    }
    expect(lord.health).toBeLessThan(10_000)
  })
})
