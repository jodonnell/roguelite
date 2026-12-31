import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const biterOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => biterOf(run).mood

const ROOM = `
##############################
#............................#
#............................#
#..........b.................#
#..........----..............#
#............................#
#............................#
#..@.........................#
##############################
`

describe("the biter", () => {
  it("stays in the air, and leaves alone who is far away", () => {
    const run = runIn(ROOM.replace("b.................", ".................b"))
    for (let i = 0; i < 200; i += 1) {
      play(run, {}, 1)
      expect(biterOf(run).y).toBeLessThan(6 * CELL)
      expect(mood(run)).toBe("idle")
    }
  })

  it("comes near, winds up, and lunges at the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 60)
  })

  it("misses a hero that has moved away since it took aim", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    run.hero.x += 6 * CELL * (run.hero.x < 15 * CELL ? 1 : -1)
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, () => mood(run) === "idle")
  })

  it("isn't lost when it winds up just where the hero is", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { hero } = run
    hero.safeSteps = 1000
    const biter = biterOf(run)
    biter.x = hero.x
    biter.y = hero.y - hero.height / 2 + biter.height / 2
    Object.assign(biter, { vx: 0, vy: 0 })
    play(run, {}, 1)
    expect(biter.x).toBeCloseTo(hero.x, -1)
  })
})
