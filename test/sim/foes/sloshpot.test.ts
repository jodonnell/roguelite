import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const potOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => potOf(run).mood

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..............s...#
#............#######
#..@...............#
####################
`

describe("the sloshpot", () => {
  it("winds up, then throws a blot that reaches the hero", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.shots).toEqual([])
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, ({ shots }) => shots.length > 0, {}, 10)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
    expect(run.shots).toEqual([])
  })

  it("throws where the hero was, and the blot bursts on the floor", () => {
    const run = runIn(ROOM)
    playUntil(run, ({ shots }) => shots.length > 0)
    const events = playUntil(run, ({ shots }) => shots.length === 0, {
      right: true,
    })
    expect(run.hero.health).toBe(run.stats.health)
    expect(events.map(({ type }) => type)).toContain("burst")
  })

  it("has its blot burst by a swing", () => {
    const run = runIn(ROOM)
    playUntil(run, ({ shots }) => shots.length > 0)
    run.rooms[run.at].foes = []
    const near = ({ hero, shots }: Run) =>
      shots.some(({ x }) => x - hero.x < run.stats.reach + 20)
    playUntil(run, near)
    play(run, { right: true, attack: true }, 1)
    playUntil(run, ({ shots }) => shots.length === 0, {}, 20)
    expect(run.hero.health).toBe(run.stats.health)
  })
})

describe("a sloshpot that a hero runs away from", () => {
  const LONG = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#........@............s........#
################################
`
  /** Where the next blot is going to be once it is as low as the hero. */
  const landingOf = (run: Run) => {
    const before = run.shots.length
    // It runs, but never gets away.
    const isThrown = ({ hero, shots }: Run) => {
      if (hero.x < 6 * CELL) hero.x = 12 * CELL
      return shots.length > before
    }
    playUntil(run, isThrown, { left: true })
    const { x, y, vx, vy, gravity } = run.shots[run.shots.length - 1]
    const down = run.hero.y - run.hero.height / 2 - y
    const steps = (-vy + Math.sqrt(vy * vy + 2 * gravity * down)) / gravity
    return x + vx * steps
  }

  it("throws ahead of it the second time", () => {
    const run = runIn(LONG)
    run.hero.safeSteps = 1e6
    const first = landingOf(run)
    expect(Math.abs(first - run.hero.x)).toBeLessThan(CELL)
    run.shots = []
    const second = landingOf(run)
    expect(second).toBeLessThan(run.hero.x - 2 * CELL)
  })

  it("throws at one that stands still where that is", () => {
    const run = runIn(LONG)
    run.hero.safeSteps = 1e6
    potOf(run).wary = "run"
    playUntil(run, ({ shots }) => shots.length > 0)
    const { hero, shots } = run
    expect(Math.sign(shots[0].vx)).toBe(Math.sign(hero.x - potOf(run).x))
    playUntil(run, (now) => now.shots.length === 0, {}, 200)
  })

  it("throws ahead if another is about to throw", () => {
    const run = runIn(LONG.replace("......s........#", "s...s..........#"))
    run.hero.safeSteps = 1e6
    playUntil(run, () =>
      run.rooms[run.at].foes.some(({ attack }) => attack === "lead"),
    )
  })
})
