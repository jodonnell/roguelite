import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const weightOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => weightOf(run).mood
const isUp = (run: Run) => weightOf(run).y - weightOf(run).height === CELL

const ROOM = `
####################
#..................#
#.............k....#
#..................#
#..................#
#......-----.......#
#..................#
#..................#
#..@...............#
####################
`

describe("the clonk", () => {
  it("hangs under the ceiling, and creeps along until it is over the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, isUp)
    const { x } = weightOf(run)
    playUntil(run, () => mood(run) === "windup")
    expect(isUp(run)).toBe(true)
    expect(weightOf(run).x).toBeLessThan(x - CELL)
    expect(Math.abs(weightOf(run).x - run.hero.x)).toBeLessThan(CELL)
  })

  it("drops on whoever stays under it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
  })

  it("misses who steps aside, lies there for a while, and is pulled up", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(run.stats.health)
    expect(weightOf(run).y).toBe(9 * CELL)
    playUntil(run, isUp)
  })

  it("falls through platforms", () => {
    const run = runIn(ROOM.replace("@", ".").replace("#......-", "#..@...-"))
    run.hero.x = 9.5 * CELL
    run.hero.y = 5 * CELL
    run.hero.safeSteps = 10_000
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest")
    expect(weightOf(run).y).toBe(9 * CELL)
  })

  it("comes to rest in the opening of a door in the floor", () => {
    const run = runIn(`
##########
#........#
#...k....#
#........#
#...@....#
###---####
###BBB####
`)
    run.hero.safeSteps = 10_000
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest", {}, 60)
    playUntil(run, isUp)
  })

  it("isn't budged by blows", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    playUntil(run, () => mood(run) === "rest", { right: true })
    const { x, health } = weightOf(run)
    run.hero.x = x + 2 * CELL
    play(run, { left: true, attack: true }, 14)
    expect(weightOf(run).health).toBeLessThan(health)
    expect(mood(run)).toBe("rest")
    expect(Math.abs(weightOf(run).x - x)).toBeLessThan(CELL / 4)
  })
})
