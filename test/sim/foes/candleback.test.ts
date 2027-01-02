import { describe, expect, it } from "vitest"
import { CRASH } from "@/src/sim/foes/candleback"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { boxesOf, harmsOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const beetleOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => beetleOf(run).mood

/** The hero is on a shelf above, where the beetle doesn't look. */
const ALONE = `
################
#.@............#
#.--...........#
#..............#
#..............#
#..............#
#......c.......#
#...########...#
#..............#
################
`
const TOGETHER = `
################
#..............#
#..............#
#..............#
#..............#
#..@.......c...#
################
`

describe("the candleback beetle", () => {
  it("patrols its floor, and turns at the ledges", () => {
    const run = runIn(ALONE)
    const seen = new Set<number>()
    for (let i = 0; i < 1000; i += 1) {
      play(run, {}, 1)
      seen.add(beetleOf(run).facing)
      expect(beetleOf(run).y).toBe(7 * CELL)
    }
    expect(seen).toEqual(new Set([1, -1]))
  })

  it("turns at walls", () => {
    const run = runIn(ALONE.replace("#...########...#", "################"))
    const turns = new Set<number>()
    for (let i = 0; i < 1000; i += 1) {
      play(run, {}, 1)
      turns.add(beetleOf(run).facing)
    }
    expect(turns).toEqual(new Set([1, -1]))
  })

  it("winds up when it sees the hero, then charges, then rests", () => {
    const run = runIn(TOGETHER)
    playUntil(run, () => mood(run) === "windup")
    const from = beetleOf(run).x
    playUntil(run, () => mood(run) === "strike")
    // It only backs up, for a run-up.
    const begins = beetleOf(run).x
    expect(begins).toBeGreaterThanOrEqual(from)
    // The hero jumps up out of the way.
    play(run, { jump: true }, 12)
    expect(beetleOf(run).x).toBeLessThan(begins - CELL)
    playUntil(run, () => mood(run) === "rest")
    playUntil(run, () => mood(run) === "idle")
  })

  it("looks round for who let it run past", () => {
    const run = runIn(`
################################
#..............................#
#..............................#
#.............@....c...........#
################################
`)
    const beetle = beetleOf(run)
    beetle.facing = -1
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    expect(beetle.x).toBeLessThan(run.hero.x)
    playUntil(run, () => mood(run) === "windup")
    expect(beetle.facing).toBe(1)
  })

  it("doesn't see through a wall", () => {
    const run = runIn(TOGETHER.replace("#..@.......c...#", "#..@...#...c...#"))
    for (let i = 0; i < 600; i += 1) {
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("doesn't charge off a ledge", () => {
    const run = runIn(`
################
#..............#
#..............#
#.@.........c..#
#.--...#########
#..............#
#..............#
################
`)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest")
    expect(beetleOf(run).y).toBe(4 * CELL)
  })

  it("stops now and then on its way", () => {
    const run = runIn(ALONE)
    playUntil(run, () => beetleOf(run).vx !== 0)
    playUntil(run, () => beetleOf(run).vx === 0)
    playUntil(run, () => beetleOf(run).vx !== 0)
  })

  it("can be hit at its wing cases as it rears up, and they hurt nobody", () => {
    const run = runIn(TOGETHER)
    const highest = () =>
      Math.min(...boxesOf(beetleOf(run)).map(({ top }) => top))
    const low = highest()
    playUntil(run, () => highest() < low)
    expect(mood(run)).toBe("windup")
    expect(harmsOf(beetleOf(run))).toHaveLength(1)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => highest() === low, {}, 20)
  })

  it("bounces off a wall, and is itself again after that", () => {
    const run = runIn(TOGETHER)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    const beetle = beetleOf(run)
    const at = beetle.x
    expect(beetle.attack).toBe(CRASH)
    play(run, {}, 10)
    expect((beetle.x - at) * beetle.facing).toBeLessThan(0)
    playUntil(run, () => mood(run) === "idle")
    expect(beetle.attack).toBe("")
  })
})
