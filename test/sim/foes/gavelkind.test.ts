import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { AIMED_STEPS } from "@/src/sim/foes/gavelkind"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#...............u..............#
#..............................#
#..............................#
#.....------...................#
#..............................#
#..............................#
#..@...........................#
################################
`
const FLOOR = 9 * CELL
const judgeOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => judgeOf(run).mood
const hasMadeUpItsMind = (run: Run) =>
  mood(run) === "windup" && judgeOf(run).moodSteps > AIMED_STEPS

describe("the gavelkind", () => {
  it("is never on the floor but to strike it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => {
      if (mood(run) !== "strike")
        expect(judgeOf(run).y).toBeLessThan(run.hero.y - run.hero.height)
      return mood(run) === "strike"
    })
  })

  it("comes down on who stays where it is", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 40)
    playUntil(run, () => mood(run) === "rest", {}, 20)
    expect(judgeOf(run).y).toBe(FLOOR)
  })

  it("misses who walks away once it has made up its mind", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasMadeUpItsMind(run))
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("sticks in the floor, where a blow gets at it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => hasMadeUpItsMind(run))
    playUntil(run, () => mood(run) === "rest", { right: true })
    const { health } = judgeOf(run)
    const way = judgeOf(run).x < run.hero.x ? { left: true } : { right: true }
    playUntil(
      run,
      ({ hero }) => Math.abs(judgeOf(run).x - hero.x) < 2.5 * CELL,
      way,
      60,
    )
    playUntil(run, () => judgeOf(run).health < health, { attack: true }, 20)
  })

  it("gets at who stands on a platform, and stops there", () => {
    const run = runIn(ROOM)
    Object.assign(run.hero, { x: 9 * CELL, y: 5 * CELL })
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    playUntil(run, () => mood(run) === "rest", {}, 20)
    expect(judgeOf(run).y).toBe(5 * CELL)
  })

  it("hurts and tosses its own friends, if they are under it", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "strike")
    const friend = createFoe("candleback", 9, run.hero.x, FLOOR)
    run.rooms[run.at].foes.push(friend)
    playUntil(run, () => friend.health < foes.candleback.health, {}, 40)
    playUntil(run, () => friend.y < FLOOR, {}, 30)
  })
})
