import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { NEAREST, WINDUP_STEPS } from "@/src/sim/foes/mortarboard"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#..................#
#..@..........µ....#
####################
`
const mortarOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => mortarOf(run).mood
const isFlying = ({ shots }: Run) => shots.length > 0

/** One that has just thrown its nut at a hero who stands there. */
const thrown = (picture = ROOM) => {
  const run = runIn(picture)
  playUntil(run, isFlying)
  return run
}

describe("the mortarboard", () => {
  it("warns for most of a second, and throws one nut", () => {
    expect(WINDUP_STEPS / STEPS_PER_SECOND).toBeGreaterThanOrEqual(0.8)
    expect(thrown().shots).toHaveLength(1)
  })

  it("throws it high over whoever is between, and down onto the hero", () => {
    const run = thrown()
    const { hero } = run
    const from = run.shots[0].y
    let highest = from
    playUntil(run, ({ shots, stats }) => {
      for (const { y } of shots) highest = Math.min(highest, y)
      return hero.health < stats.health
    })
    expect(from - highest).toBeGreaterThan(2 * CELL)
  })

  it("misses whoever walks on", () => {
    const run = thrown()
    playUntil(run, (now) => !isFlying(now), { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("gets over a wall", () => {
    const run = thrown(`
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#.......##.........#
#..@....##....µ....#
####################
`)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })

  it("keeps it lower under a low ceiling", () => {
    const run = thrown(`
####################
#..................#
#..................#
#..................#
#..@..........µ....#
####################
`)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })

  it("throws nothing where a floor is in the way", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..@...............#
############.......#
#..................#
#..................#
#.........µ........#
####################
`)
    play(run, {}, 5 * STEPS_PER_SECOND)
    expect(mortarOf(run).strikes).toBe(0)
  })

  it("can do nothing to whoever is right at it, and stays where it is", () => {
    const run = runIn(ROOM)
    const mortar = mortarOf(run)
    const { x } = mortar
    run.hero.x = x - NEAREST + 10
    play(run, {}, 5 * STEPS_PER_SECOND)
    expect(mood(run)).toBe("idle")
    expect(mortar.x).toBe(x)
  })

  it("bursts on the floor, and leaves nothing there", () => {
    const run = thrown()
    run.hero.safeSteps = 1e5
    playUntil(run, (now) => !isFlying(now))
    expect(run.shots).toEqual([])
  })

  it("is no harder to fell than others of its size", () => {
    expect(foes.mortarboard.health).toBeLessThanOrEqual(foes.candleback.health)
  })
})
