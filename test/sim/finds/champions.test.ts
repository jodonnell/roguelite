import { describe, expect, it } from "vitest"
import { isAtTrick, TRICK } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import type { FindName } from "@/src/sim/finds"
import type { FoeName } from "@/src/sim/foes"
import { freshSpell } from "@/src/sim/conjure"
import { letOut } from "@/src/sim/finds/pickledBees"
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
  it.each(KINDS)("holds a %s, but lets it end what it was at", (kind) => {
    const { run, lord } = facing("librariansShush", kind)
    const other = putFoe(run, -240, { isStill: false })
    run.spell = freshSpell("springCabbage")
    play(run, { conjure: true }, 2)
    expect(other.heldSteps).toBeGreaterThan(0)
    expect(lord.heldSteps).toBeGreaterThan(0)
    expect(isAtTrick(lord)).toBe(true)
  })

  it.each(KINDS)("stings a %s, but doesn't break it off", (kind) => {
    const { run, lord } = facing("pickledBees", kind)
    letOut(run, { x: lord.x, y: lord.y - 200 }, 9)
    for (let i = 0; i < 90 && lord.health === 10_000; i += 1) {
      const { moodSteps } = lord
      play(run, {}, 1)
      expect(isAtTrick(lord)).toBe(true)
      expect(lord.moodSteps).toBeGreaterThanOrEqual(moodSteps)
    }
    expect(lord.health).toBeLessThan(10_000)
  })
})
