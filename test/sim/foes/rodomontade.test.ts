import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import {
  COMES_LOOSE_AT,
  DUCKED_AT,
  LAST_STEPS,
  PEEKS_AT,
  pointsAt,
  topOf,
} from "@/src/sim/foes/rodomontade"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe, fitsAt } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"
import { told } from "./taking"

const FLAT = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#..................#
#..................#
#..@.....D.........#
####################
`
/** The hero stands in a pit, lower than all others. */
const PIT = `
####################
#..................#
#..................#
#..................#
#..................#
#........D.........#
#...############...#
#..................#
#@.................#
####################
`
/** There is a floor between the lightning and the hero. */
const FLOORS = `
####################
#..................#
#..................#
#........D.........#
####################
#..................#
#..................#
#........@.........#
####################
`

const rodOf = (run: Run) => {
  const rod = run.rooms[run.at].foes.find(({ kind }) => kind === "rodomontade")
  if (!rod) throw new Error("No rodomontade here")
  return rod
}
const mood = (run: Run) => rodOf(run).mood
const untilStrike = (run: Run) =>
  playUntil(run, () => mood(run) === "strike" && rodOf(run).moodSteps > 2)

describe("the rodomontade", () => {
  it("stands taller than any hero, and ducks under it as thunder comes", () => {
    const run = runIn(FLAT)
    const head = boxOf(run.hero).top
    expect(topOf(rodOf(run))).toBeLessThan(head)
    playUntil(run, () => mood(run) === "windup")
    play(run, {}, DUCKED_AT)
    expect(topOf(rodOf(run))).toBeGreaterThan(head)
  })

  it("points at who will be struck, and can be hit at that arm", () => {
    const run = runIn(FLAT)
    playUntil(run, () => !!rodOf(run).bolt?.isSet)
    const rod = rodOf(run)
    const side = Math.sign(run.hero.x - rod.x)
    expect(rod.facing).toBe(side)
    expect(Math.sign(Math.cos(pointsAt(rod) ?? 0))).toBe(side)
    const reach = Math.max(
      ...boxesOf(rod).map(({ left, right }) =>
        side > 0 ? right - rod.x : rod.x - left,
      ),
    )
    expect(reach).toBeGreaterThan(rod.width)
  })

  it("gives the same last sign, whoever is going to be struck", () => {
    for (const isHit of [false, true]) {
      const run = runIn(FLAT)
      playUntil(run, () => mood(run) === "windup")
      if (isHit) hurtFoe(run, rodOf(run), 5, 1)
      const isShut = () =>
        run.events.some(
          (event) => event.type === "antic" && event.what === "shuts",
        )
      playUntil(run, isShut)
      const from = run.step
      playUntil(run, () => mood(run) === "strike")
      expect(run.step - from).toBeCloseTo(LAST_STEPS, -1)
    }
  })

  it("is stuck with its neck after that, and can be hit", () => {
    const run = runIn(FLAT)
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, PEEKS_AT + 6)
    const stuck = topOf(rodOf(run))
    play(run, {}, COMES_LOOSE_AT - PEEKS_AT - 8)
    expect(topOf(rodOf(run))).toBe(stuck)
    playUntil(run, () => mood(run) === "idle")
    expect(topOf(rodOf(run))).toBeLessThan(stuck)
  })

  it("can be hit at its rod only while that is up", () => {
    const run = runIn(FLAT)
    const highest = () => Math.min(...boxesOf(rodOf(run)).map(({ top }) => top))
    expect(highest()).toBe(topOf(rodOf(run)))
    playUntil(run, () => mood(run) === "windup")
    expect(highest()).toBe(topOf(rodOf(run)))
  })

  it("has the lightning strike the hero, if nobody is higher", () => {
    const run = runIn(FLAT)
    untilStrike(run)
    expect(run.hero.health).toBeLessThan(run.stats.health)
    expect(rodOf(run).health).toBe(foes.rodomontade.health)
  })

  it("misses whoever goes aside at the last moment", () => {
    // Far enough off not to run into the rod itself, which strikes too.
    const run = runIn(FLAT.replace("D...", "...D"))
    playUntil(run, () => !!rodOf(run).bolt?.isSet)
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("has it strike another foe that is higher, and spare the hero", () => {
    const run = runIn(FLAT)
    const flier = createFoe("dandelord", 77, 16 * CELL, 4 * CELL)
    run.rooms[run.at].foes.push(flier)
    playUntil(
      run,
      () => mood(run) === "strike" && rodOf(run).moodSteps > 2,
      {},
      600,
    )
    expect(flier.health).toBeLessThan(foes.dandelord.health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is struck itself if all others are lower", () => {
    const run = runIn(PIT)
    playUntil(run, () => mood(run) === "rest")
    expect(rodOf(run).attack).toBe("struck")
    expect(rodOf(run).health).toBeLessThan(foes.rodomontade.health)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("shoots up when it is hit as it ducks, and is struck itself", () => {
    const run = runIn(FLAT)
    playUntil(run, () => mood(run) === "windup")
    hurtFoe(run, rodOf(run), 5, 1)
    const { health } = rodOf(run)
    expect(topOf(rodOf(run))).toBeLessThan(boxOf(run.hero).top)
    const events = playUntil(run, () => mood(run) === "rest")
    expect(rodOf(run).attack).toBe("struck")
    expect(rodOf(run).health).toBeLessThan(health)
    expect(run.hero.health).toBe(run.stats.health)
    expect(told(events)).toContain("struck")
  })

  it("leaves time to get away from it before that", () => {
    const run = runIn(FLAT)
    playUntil(run, () => mood(run) === "windup")
    run.hero.x = rodOf(run).x - CELL
    hurtFoe(run, rodOf(run), 5, 1)
    playUntil(run, () => mood(run) === "rest", { left: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("lets no lightning through a floor", () => {
    const run = runIn(FLOORS)
    playUntil(run, () => mood(run) === "windup", {}, 600)
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("goes nowhere where its rod would be in the ceiling", () => {
    const run = runIn(`
####################
#.........##########
#.........##########
#.........##########
#.........##########
#.........##########
#.........##########
#.....D............#
#@.................#
####################
`)
    run.hero.x = 18 * CELL
    for (let i = 0; i < 900; i += 1) {
      Object.assign(run.hero, { safeSteps: 100 })
      play(run, {}, 1)
      if (rodOf(run).isGrounded) {
        expect(rodOf(run).x).toBeLessThan(10 * CELL)
      }
    }
    const { grid } = run.rooms[run.at]
    expect(fitsAt("rodomontade", grid, 5.5 * CELL, 9 * CELL)).toBe(true)
    expect(fitsAt("rodomontade", grid, 14.5 * CELL, 9 * CELL)).toBe(false)
  })

  it("hurts nobody that touches it, but by lightning", () => {
    const run = runIn(FLAT)
    for (let i = 0; i < 100 && mood(run) !== "windup"; i += 1) {
      const { x, y } = rodOf(run)
      Object.assign(run.hero, { x, y, vx: 0, vy: 0, safeSteps: 0 })
      play(run, {}, 1)
      expect(run.hero.health).toBe(run.stats.health)
    }
  })
})
