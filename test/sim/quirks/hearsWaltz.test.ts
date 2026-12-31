import { describe, expect, it } from "vitest"
import { BEAT_STEPS, beatAt } from "@/src/sim/quirks/hearsWaltz"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("someone who hears a waltz", () => {
  const takenOn = (beat: number) => {
    const run = runWith("hearsWaltz")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 120
    const { health } = foe
    const soon = run.stats.windup + 2
    playUntil(run, ({ step }) => {
      const then = beatAt(step + soon)
      return then.beat === beat && then.passed === BEAT_STEPS / 2
    })
    play(run, { attack: true }, 1)
    playUntil(run, () => foe.health < health)
    return health - foe.health
  }

  it("hits hardest on three", () => {
    expect(takenOn(2)).toBeGreaterThan(takenOn(0) * 1.5)
    expect(takenOn(1)).toBe(takenOn(0))
  })

  it("hears one beat after the other", () => {
    const run = runWith("hearsWaltz")
    calmFoe(run)
    const beats = play(run, {}, 6 * BEAT_STEPS).flatMap((event) =>
      event.type === "beat" ? [event.beat] : [],
    )
    expect(beats).toEqual([1, 2, 0, 1, 2, 0])
  })
})
