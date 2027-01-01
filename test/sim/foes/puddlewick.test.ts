import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { willBurn } from "@/src/sim/foes/puddlewick"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const candleOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => candleOf(run).mood
const isBurning = ({ shots }: Run) => shots.length > 0

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#.....@.....w......#
####################
`
/** Lets it spill all its wax once, and then do no more. */
const spill = (run: Run) => {
  playUntil(run, () => mood(run) === "rest")
  candleOf(run).moodSteps = -10_000
}

describe("the puddlewick", () => {
  it("spills a row of burning wax along the floor, the way it looks", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, () => mood(run) === "windup")
    expect(run.shots).toEqual([])
    const { x, y, facing } = candleOf(run)
    spill(run)
    expect(run.shots.length).toBeGreaterThan(2)
    for (const puddle of run.shots) {
      expect(puddle.y).toBe(y)
      expect((puddle.x - x) * facing).toBeGreaterThan(0)
    }
  })

  it("is known from the start of its wind-up where its wax will burn", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, () => mood(run) === "windup" && candleOf(run).moodSteps > 0)
    const places = willBurn(candleOf(run), run.rooms[run.at].grid)
    spill(run)
    expect(run.shots.map(({ x, y }) => ({ x, y }))).toEqual(places)
  })

  it("burns a hero that stands in the wax", () => {
    const run = runIn(ROOM)
    playUntil(run, isBurning)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 60)
  })

  it("can be waited out: the wax lies still, then goes out", () => {
    const run = runIn(ROOM.replace("@", ".").replace("#..", "#@."))
    run.hero.safeSteps = 10_000
    const candle = candleOf(run)
    Object.assign(candle, { mood: "windup", moodSteps: 0 })
    spill(run)
    const places = run.shots.map(({ x }) => x)
    play(run, {}, 30)
    expect(run.shots.map(({ x }) => x)).toEqual(places)
    playUntil(run, (now) => !isBurning(now), {}, 600)
  })

  it("isn't cut by a swing", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    spill(run)
    const { length } = run.shots
    run.rooms[run.at].foes = []
    run.hero.x = run.shots[0].x - CELL
    play(run, { attack: true, right: true }, 14)
    expect(run.shots).toHaveLength(length)
  })

  it("spills its wax over leaves too", () => {
    const run = runIn(`
####################
#..................#
#..................#
#.......w..........#
#.~~~~~-----.......#
#..............@...#
####################
`)
    run.hero.safeSteps = 10_000
    Object.assign(candleOf(run), { mood: "windup", moodSteps: 0 })
    spill(run)
    const isOverLeaf = ({ x }: { x: number }) => x < 7 * CELL
    expect(run.shots.some(isOverLeaf)).toBe(true)
  })

  it("spills nothing over a ledge or into a wall", () => {
    const run = runIn(`
####################
#..................#
#..................#
#.@.....w..........#
#.--..#####........#
#..................#
####################
`)
    run.hero.safeSteps = 10_000
    const candle = candleOf(run)
    Object.assign(candle, { mood: "windup", moodSteps: 0 })
    const { x } = candle
    spill(run)
    for (const puddle of run.shots) {
      expect(puddle.x).toBeGreaterThan(6 * CELL)
      expect(puddle.x).toBeLessThan(x)
    }
  })
})

describe("a puddlewick that a hero gets behind", () => {
  const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#.........@.....w............#
##############################
`
  /** The hero stands behind it as it is done with its spill. */
  const outwitted = () => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    playUntil(run, () => mood(run) === "rest")
    const candle = candleOf(run)
    run.hero.x = candle.x - candle.facing * 2 * CELL
    playUntil(run, () => mood(run) === "idle")
    run.shots = []
    return run
  }

  it("lets it run down all around the next time, but not so far", () => {
    const run = outwitted()
    playUntil(run, () => mood(run) === "windup", {}, 200)
    play(run, {}, 1)
    expect(candleOf(run).attack).toBe("round")
    playUntil(run, () => mood(run) === "rest")
    const { x } = candleOf(run)
    const ways = run.shots.map((shot) => shot.x - x)
    expect(ways.some((way) => way > 0)).toBe(true)
    expect(ways.some((way) => way < 0)).toBe(true)
    expect(Math.max(...ways.map(Math.abs))).toBeLessThan(5 * CELL)
  })

  it("spills as ever after that", () => {
    const run = outwitted()
    playUntil(run, () => candleOf(run).attack === "round")
    playUntil(run, () => mood(run) === "rest")
    const candle = candleOf(run)
    run.hero.x = candle.x + candle.facing * 4 * CELL
    playUntil(run, () => mood(run) === "idle")
    playUntil(run, () => mood(run) === "windup")
    expect(candleOf(run).attack).toBe("")
  })
})

describe("a puddlewick that is oiled", () => {
  const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#.@.................w....i...#
##############################
`
  const farthest = (isOiled: boolean) => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    const candle = candleOf(run)
    const smith = run.rooms[run.at].foes[1]
    smith.stunSteps = 1e6
    candle.oilSteps = isOiled ? 1000 : 0
    Object.assign(candle, { mood: "windup", moodSteps: 0 })
    const { x } = candle
    playUntil(run, () => mood(run) === "rest")
    return { far: Math.max(...run.shots.map((s) => Math.abs(s.x - x))), run }
  }

  it("has its wax run much further, and slips at once", () => {
    const { far, run } = farthest(true)
    expect(far).toBeGreaterThan(1.5 * farthest(false).far)
    const events = play(run, {}, 3)
    expect(events.map(({ type }) => type)).toContain("slip")
    expect(candleOf(run).oilSteps).toBe(0)
  })
})
