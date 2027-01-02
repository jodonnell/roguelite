import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const potOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => potOf(run).mood

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#..............s...#
#..@...............#
####################
`
const TALL_ROOM = ROOM.replace(
  "#..................#",
  "#..................#\n".repeat(5).trim(),
)
const LOW_ROOM = `
####################
#..................#
#..................#
#..................#
#..............s...#
#..@...............#
####################
`
/** A pot that has just flung its ball at a hero who stands there. */
const flung = () => {
  const run = runIn(ROOM)
  playUntil(run, ({ shots }) => shots.length > 0)
  return run
}
/** The hero swings as soon as the ball is near. */
const batBack = (run: Run) => {
  playUntil(run, ({ hero, shots }) =>
    shots.some(
      ({ x, y }) =>
        Math.hypot(x - hero.x, y - hero.y + hero.height / 2) < run.stats.reach,
    ),
  )
  play(run, { right: true, attack: true }, 1)
}

describe("the sloshpot", () => {
  it("is never on the floor", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e5
    for (let i = 0; i < 900; i += 1) {
      play(run, {}, 1)
      expect(potOf(run).isGrounded).toBe(false)
    }
  })

  it("winds up, then flings a ball that reaches the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.shots).toEqual([])
    playUntil(run, ({ shots }) => shots.length > 0)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
  })

  it("flings it at where the hero was", () => {
    const run = flung()
    playUntil(run, ({ shots }) => shots.length === 0, { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("holds its ball up where a blow can meet it", () => {
    const run = runIn(ROOM)
    const pot = potOf(run)
    playUntil(run, () => mood(run) === "windup")
    const highest = () => Math.min(...boxesOf(pot).map(({ top }) => top))
    const before = pot.y - highest()
    playUntil(run, () => mood(run) === "strike")
    expect(pot.y - highest()).toBeGreaterThan(before)
  })

  it("comes down before it winds up, so that its ball is in the picture", () => {
    const run = runIn(TALL_ROOM)
    const pot = potOf(run)
    run.hero.safeSteps = 1e5
    playUntil(run, () => mood(run) === "strike")
    const usual = pot.y
    Object.assign(pot, { y: usual - 4 * CELL, mood: "idle", moodSteps: 200 })
    playUntil(run, () => mood(run) === "windup")
    expect(pot.y).toBeGreaterThan(usual - 2.5 * CELL)
  })

  it("doesn't fling it at a hero on the other side of a floor", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..@...............#
############.......#
############.......#
#..................#
#......s...........#
#..................#
####################
`)
    run.hero.safeSteps = 1e5
    play(run, {}, 600)
    expect(potOf(run).strikes).toBe(0)
  })

  it("keeps out of the place of another one", () => {
    const run = runIn(ROOM.replace("s...", "ss.."))
    run.hero.safeSteps = 1e5
    const [one, other] = run.rooms[run.at].foes
    playUntil(
      run,
      () => Math.abs(one.x - other.x) > foes.sloshpot.width * 0.75,
      {},
      300,
    )
  })

  it("throws it under a low ceiling too", () => {
    const run = runIn(LOW_ROOM)
    playUntil(run, ({ shots }) => shots.length > 0)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
  })

  it("gets its ball back if that is hit, wherever it has flown since", () => {
    const run = flung()
    const pot = potOf(run)
    batBack(run)
    playUntil(run, () => pot.health < foes.sloshpot.health, {}, 200)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("has its ball fly off when that is hit after its end, even one that just falls", () => {
    const run = flung()
    const [ball] = run.shots
    run.rooms[run.at].foes = []
    ball.vx = 0
    sendBack(run, ball)
    playUntil(run, ({ shots }) => shots.length === 0, {}, 120)
  })

  it("gathers its jam while it still rises, and flings it from up there", () => {
    const run = runIn(ROOM)
    const pot = potOf(run)
    pot.y = run.hero.y
    playUntil(run, () => mood(run) === "windup", {}, 20)
    const began = pot.y
    playUntil(run, () => mood(run) === "strike")
    expect(pot.y).toBeLessThan(began - CELL)
  })

  it("is out of reach from the floor, until it is empty", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e5
    playUntil(run, () => mood(run) === "rest")
    playUntil(run, () => mood(run) === "strike")
    const over = () => run.hero.y - run.hero.height - potOf(run).y
    expect(over()).toBeGreaterThan(0)
    playUntil(run, () => mood(run) === "rest")
    playUntil(run, () => over() < -CELL, {}, 90)
    expect(mood(run)).toBe("rest")
  })
})
