import { describe, expect, it } from "vitest"
import { launch } from "@/src/sim/shots"
import { newRun, play, playUntil } from "./play"

describe("a shot that waits", () => {
  const WAITS = 30
  /** One that hangs right on the hero, or somewhere over it. */
  const hang = (over: number) => {
    const run = newRun()
    const { x, y } = run.hero
    const still = { gravity: 1, vx: 0, vy: 0 }
    const what = { look: "chip", size: 40, damage: 5, waits: WAITS } as const
    launch(run, { ...what, ...still, x, y: y - over })
    return run
  }

  it("hangs where it is until its time has come, and then flies", () => {
    const run = hang(300)
    const [shot] = run.shots
    const { y } = shot
    play(run, {}, WAITS)
    expect(shot.y).toBe(y)
    play(run, {}, 5)
    expect(shot.y).toBeGreaterThan(y)
  })

  it("does no harm while it hangs", () => {
    const run = hang(10)
    play(run, {}, WAITS)
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })
})
