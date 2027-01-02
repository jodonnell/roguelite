import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const bootOf = (run: Run) => {
  const boot = run.rooms[run.at].foes.find(({ kind }) => kind === "lonesole")
  if (!boot) throw new Error("No boot here")
  return boot
}
const mood = (run: Run) => bootOf(run).mood
const { mark } = foes.lonesole

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#..@.......${mark}.................#
##############################
`
const FLOOR = 10 * CELL

/** It is in the middle of its stride, high up. */
const striding = () => {
  const run = runIn(ROOM)
  playUntil(run, () => mood(run) === "strike")
  playUntil(run, () => bootOf(run).vy > 0)
  return run
}

describe("the lonesole", () => {
  it("lifts its toe for long, and then treads on who stands still", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 240)
  })

  it("misses who runs under it while it is up", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    const { health } = run.hero
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(health)
    // And now one is behind it.
    expect(run.hero.x).toBeGreaterThan(bootOf(run).x)
  })

  it("stands still after each stride, for long enough to be hit", () => {
    const run = striding()
    run.hero.safeSteps = 1e6
    playUntil(run, () => mood(run) === "rest")
    const { x, y } = bootOf(run)
    expect(y).toBeCloseTo(FLOOR)
    play(run, {}, STEPS_PER_SECOND)
    expect(bootOf(run).x).toBe(x)
  })

  it("doesn't look whom it treads on", () => {
    const run = striding()
    run.hero.safeSteps = 1e6
    const beetle = createFoe("candleback", 7, run.hero.x, FLOOR)
    beetle.stunSteps = 1000
    run.rooms[run.at].foes.push(beetle)
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, 3)
    expect(beetle.health).toBeLessThan(foes.candleback.health)
  })

  it("is hurt by each blow, wherever it hits", () => {
    const run = runIn(ROOM)
    for (const from of [1, -1] as const) {
      const { health } = bootOf(run)
      hurtFoe(run, bootOf(run), 1, from)
      expect(bootOf(run).health).toBeLessThan(health)
    }
  })

  it("leaves alone who is far away", () => {
    const run = runIn(ROOM)
    run.hero.x = 28 * CELL
    bootOf(run).x = 3 * CELL
    for (let i = 0; i < 400; i += 1) {
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })
})
