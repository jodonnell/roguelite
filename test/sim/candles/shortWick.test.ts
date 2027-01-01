import { describe, expect, it } from "vitest"
import { WARNS_FOR } from "@/src/sim/candles/shortWick"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { addFoe, litRun } from "./lit"

const LONG = 3000
/** Somebody who stands there and does nothing. */
const withFoe = () => {
  const run = litRun("shortWick")
  const foe = addFoe(run, "candleback", 500)
  foe.stunSteps = 1e6
  foe.health = 1e6
  return { run, foe }
}
/** A real blow at somebody right before the hero. */
const strike = (run: Run, foe: Foe) => {
  foe.x = run.hero.x + 70
  play(run, { attack: true }, 20)
}
const opens = (run: Run) =>
  playUntil(run, () => run.candles.wick.bite !== null, {}, LONG)

describe("the short wick", () => {
  it("burns down near foes, and by itself nowhere else", () => {
    const alone = litRun("shortWick")
    play(alone, {}, 300)
    expect(alone.candles.wick.left).toBe(1)
    const { run } = withFoe()
    play(run, {}, 300)
    expect(run.candles.wick.left).toBeLessThan(1)
  })

  it("doesn't burn down while nobody there can be hit", () => {
    const { run, foe } = withFoe()
    foe.safeSteps = 1e6
    play(run, {}, 300)
    expect(run.candles.wick.left).toBe(1)
  })

  it("is fed by a blow that lands", () => {
    const { run, foe } = withFoe()
    play(run, {}, 300)
    const { left } = run.candles.wick
    strike(run, foe)
    expect(run.candles.wick.left).toBeGreaterThan(left)
  })

  it("lets the dark bite when it is out, after a warning", () => {
    const { run } = withFoe()
    opens(run)
    const { health } = run.hero
    play(run, {}, WARNS_FOR - 2)
    expect(run.hero.health).toBe(health)
    playUntil(run, () => run.hero.health < health)
    expect(WARNS_FOR).toBeGreaterThan(40)
    // And then there is some light again.
    playUntil(run, () => run.candles.wick.bite === null)
    expect(run.candles.wick.left).toBeGreaterThan(0)
  })

  it("keeps the dark away with a blow at the last moment", () => {
    const { run, foe } = withFoe()
    opens(run)
    const { health } = run.hero
    play(run, {}, WARNS_FOR / 2)
    strike(run, foe)
    play(run, {}, WARNS_FOR)
    expect(run.hero.health).toBe(health)
    expect(run.candles.wick.bite).toBe(null)
  })

  it("lets the dark go when the last foe has fallen", () => {
    const { run, foe } = withFoe()
    // For a first ringer, no Candleback that falls spills its candle.
    run.gone = 0
    opens(run)
    const { health } = run.hero
    foe.health = 1
    strike(run, foe)
    play(run, {}, 2 * WARNS_FOR)
    expect(run.hero.health).toBeGreaterThanOrEqual(health)
  })
})
