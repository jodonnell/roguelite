import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { AIMED_STEPS } from "@/src/sim/foes/gavelkind"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#.....------...................#
#..............................#
#..............................#
#..@............u..............#
################################
`
const FLOOR = 7 * CELL
const judgeOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => judgeOf(run).mood

describe("the gavelkind", () => {
  it("throws up the floor under who stays where it is", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => run.hero.health < health, {}, 20)
    expect(Math.abs(judgeOf(run).x - run.hero.x)).toBeGreaterThan(8 * CELL)
  })

  it("misses who walks away once it has made up its mind", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    playUntil(
      run,
      () => mood(run) === "windup" && judgeOf(run).moodSteps > AIMED_STEPS,
    )
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(health)
  })

  it("judges who runs by where that one will be", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    // To and fro on the floor, before the verdict, and then on and on.
    let way = 1
    const pace = () => {
      if (run.hero.x > 12 * CELL) way = -1
      if (run.hero.x < 4 * CELL) way = 1
      return way > 0 ? { right: true } : { left: true }
    }
    while (!(mood(run) === "windup" && judgeOf(run).moodSteps >= AIMED_STEPS))
      play(run, pace(), 1)
    const ran = way
    const { x } = run.hero
    expect((judgeOf(run).aimX - x) * ran).toBeGreaterThan(CELL)
    run.hero.safeSteps = 0
    const runsOn = ran > 0 ? { right: true } : { left: true }
    playUntil(run, () => run.hero.health < health, runsOn, 60)
  })

  it("never judges beyond the end of a ledge", () => {
    const run = runIn(ROOM)
    Object.assign(run.hero, { x: 11 * CELL, y: 3 * CELL, vx: 30 })
    playUntil(run, () => {
      run.hero.vx = 30
      return mood(run) === "windup"
    })
    expect(judgeOf(run).aimX).toBeLessThanOrEqual(13 * CELL)
  })

  it("gets at who stands on a platform", () => {
    const run = runIn(ROOM)
    Object.assign(run.hero, { x: 9 * CELL, y: 3 * CELL })
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health)
    expect(judgeOf(run).aimY).toBe(3 * CELL)
  })

  it("gives no verdict on who is in the air", () => {
    const run = runIn(ROOM)
    for (let i = 0; i < 300; i += 1) {
      Object.assign(run.hero, { y: 2 * CELL, vy: 0, isGrounded: false })
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("hurts and tosses its own friends, if they stand there", () => {
    const run = runIn(ROOM)
    const friend = createFoe("candleback", 9, run.hero.x, FLOOR)
    playUntil(run, () => mood(run) === "strike")
    run.rooms[run.at].foes.push(friend)
    run.hero.safeSteps = 1000
    playUntil(run, () => friend.health < foes.candleback.health, {}, 20)
    playUntil(run, () => friend.y < FLOOR, {}, 30)
  })

  it("is broken off by a blow while it lifts its head", () => {
    const run = runIn(ROOM)
    const judge = judgeOf(run)
    judge.x = run.hero.x + 2 * CELL
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "windup" && judge.moodSteps > 20)
    play(run, { attack: true }, 12)
    expect(mood(run)).toBe("idle")
  })
})
