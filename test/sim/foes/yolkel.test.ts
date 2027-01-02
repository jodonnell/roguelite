import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#............@.....Y...........#
################################
`
const eggOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => eggOf(run).mood

/** It has seen the hero, and has settled. */
const begin = () => {
  const run = runIn(ROOM)
  run.hero.safeSteps = 10_000
  play(run, {}, 60)
  return run
}
/** The hero jumps once, and goes this way meanwhile. */
const jump = (run: Run, way: { left?: boolean; right?: boolean } = {}) => {
  play(run, { ...way, jump: true }, 12)
  playUntil(run, () => run.hero.isGrounded, way)
}

describe("the yolkel", () => {
  it("does nothing to a hero that never jumps", () => {
    const run = begin()
    for (let i = 0; i < 500; i += 1) {
      play(run, { left: i % 100 < 20, attack: i % 50 === 0 }, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("jumps when the hero does, after a warning", () => {
    const run = begin()
    play(run, { jump: true }, 2)
    expect(mood(run)).toBe("windup")
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => !eggOf(run).isGrounded)
  })

  it("comes down where the hero came down", () => {
    const run = begin()
    jump(run, { left: true })
    const { x } = run.hero
    playUntil(run, () => mood(run) === "rest")
    expect(Math.abs(eggOf(run).x - x)).toBeLessThan(CELL)
  })

  it("misses who has walked on since", () => {
    const run = begin()
    jump(run)
    run.hero.safeSteps = 0
    const { health } = run.hero
    playUntil(run, () => mood(run) === "rest", { left: true })
    expect(run.hero.health).toBe(health)
  })

  it("comes down on other foes, if one leads it there", () => {
    const run = begin()
    const other = createFoe("fortywink", 77, run.hero.x, run.hero.y)
    run.rooms[run.at].foes.push(other)
    const { health } = other
    jump(run)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest", { left: true })
    expect(other.health).toBeLessThan(health)
  })

  it("cracks as it comes down, and each blow does more from then on", () => {
    const loss = (jumps: number) => {
      const run = begin()
      for (let i = 0; i < jumps; i += 1) {
        jump(run)
        playUntil(run, () => mood(run) === "rest")
        playUntil(run, () => mood(run) === "idle")
        play(run, {}, 40)
      }
      const egg = eggOf(run)
      Object.assign(run.hero, { x: egg.x - 1.4 * CELL, facing: 1 })
      const { health } = egg
      playUntil(run, () => egg.health < health, { attack: true }, 60)
      return health - egg.health
    }
    const [whole, cracked] = [loss(0), loss(1)]
    expect(cracked).toBeGreaterThan(whole)
  })
})
