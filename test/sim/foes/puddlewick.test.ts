import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { WAX_SIZE, willBurn } from "@/src/sim/foes/puddlewick"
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
/** All places where its wax is, one step after the other, until that is over. */
const pour = (run: Run) => {
  run.hero.safeSteps = 10_000
  Object.assign(candleOf(run), { mood: "windup", moodSteps: 0 })
  const way: { x: number; y: number }[] = []
  playUntil(run, () => {
    way.push(...run.shots.map(({ x, y }) => ({ x, y })))
    return mood(run) === "rest" && !isBurning(run)
  })
  return way
}

describe("the puddlewick", () => {
  it("sends one wave of hot wax along the floor, the way it looks", () => {
    const run = runIn(ROOM)
    const { x, y, facing } = candleOf(run)
    let last = x
    for (const wax of pour(run)) {
      expect(wax.y).toBe(y)
      expect((wax.x - last) * facing).toBeGreaterThan(0)
      last = wax.x
    }
  })

  it("is known from the start of its wind-up where its wax will run", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup" && candleOf(run).moodSteps > 0)
    const places = willBurn(candleOf(run), run.rooms[run.at].grid)
    const way = pour(run)
    const near = ({ x }: { x: number }, other: { x: number }) =>
      Math.abs(x - other.x) <= WAX_SIZE
    for (const place of places)
      expect(way.some((wax) => near(wax, place))).toBe(true)
    for (const wax of way)
      expect(places.some((place) => near(wax, place))).toBe(true)
  })

  it("burns a hero that stands in its way", () => {
    const run = runIn(ROOM)
    playUntil(run, isBurning)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 60)
  })

  it("is over as soon as it has run out", () => {
    const run = runIn(ROOM)
    pour(run)
    Object.assign(candleOf(run), { stunSteps: 10_000 })
    const [{ x }] = willBurn(candleOf(run), run.rooms[run.at].grid)
    Object.assign(run.hero, { x, safeSteps: 0 })
    play(run, {}, 60)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("can be jumped, with a key held for a moment", () => {
    const run = runIn(ROOM)
    playUntil(run, isBurning)
    const isNear = ({ hero, shots }: Run) =>
      shots.some(({ x }) => Math.abs(x - hero.x) < 2.4 * CELL)
    playUntil(run, isNear)
    play(run, { jump: true }, 8)
    playUntil(run, (now) => !isBurning(now))
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("isn't cut by a swing", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, isBurning)
    run.rooms[run.at].foes = []
    run.hero.x = run.shots[0].x - 2 * CELL
    play(run, { attack: true, right: true }, 14)
    expect(run.shots).toHaveLength(1)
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
    const isOverLeaf = ({ x }: { x: number }) => x < 6 * CELL
    expect(pour(run).some(isOverLeaf)).toBe(true)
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
    const { x } = candleOf(run)
    const way = pour(run)
    expect(way.length).toBeGreaterThan(0)
    for (const wax of way) {
      expect(wax.x).toBeGreaterThan(6 * CELL - WAX_SIZE)
      expect(wax.x).toBeLessThan(x)
    }
  })
})

describe("a puddlewick that a hero gets behind", () => {
  it("bows the other way, and burns nobody there", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const candle = candleOf(run)
    const { facing } = candle
    run.hero.x = candle.x - facing * 2 * CELL
    playUntil(run, () => mood(run) === "rest")
    expect(candle.facing).toBe(facing)
    expect(run.hero.health).toBe(run.stats.health)
  })
})
