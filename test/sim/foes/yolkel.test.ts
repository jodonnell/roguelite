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

  it("is felled by a few blows, however weak they are", () => {
    const run = begin()
    const { foes } = run.rooms[run.at]
    run.hero.x = foes[0].x - 1.4 * CELL
    for (let i = 0; i < 4 && foes.includes(eggOf(run)); i += 1) {
      play(run, { attack: true, right: true }, 1)
      playUntil(run, ({ hero }) => hero.move === "free")
    }
    expect(run.rooms[run.at].foes).toEqual([])
  })
})
