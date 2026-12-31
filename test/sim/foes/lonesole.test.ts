import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const bootOf = (run: Run) => {
  const boot = run.rooms[run.at].foes.find(({ kind }) => kind === "lonesole")
  if (!boot) throw new Error("No boot here")
  return boot
}
const mood = (run: Run) => bootOf(run).mood
const { mark } = foes.lonesole

const ROOM = `
##############################
#............................#
#...........${mark}................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#..@.........................#
##############################
`
const FLOOR = 10 * CELL

/** It hangs over the hero, and is about to come down. */
const over = (picture = ROOM) => {
  const run = runIn(picture)
  playUntil(run, () => mood(run) === "windup")
  return run
}

describe("the lonesole", () => {
  it("comes gliding along the ceiling until it is over the hero", () => {
    const run = over()
    const { hero } = run
    expect(Math.abs(bootOf(run).x - hero.x)).toBeLessThan(CELL)
    expect(bootOf(run).y).toBeLessThan(hero.y - hero.height)
    expect(hero.health).toBe(run.stats.health)
  })

  it("treads on who stands still under it", () => {
    const run = over()
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
  })

  it("rises past who struck it on the floor without hurting", () => {
    const run = over()
    run.hero.x += 5 * CELL
    playUntil(run, () => mood(run) === "rest")
    run.hero.x = bootOf(run).x
    hurtFoe(run, bootOf(run), 1, 1)
    playUntil(run, ({ hero }) => bootOf(run).y < hero.y - hero.height)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("comes down where the hero was, and lies there", () => {
    const run = over()
    const { x } = bootOf(run)
    run.hero.x += 5 * CELL
    playUntil(run, () => mood(run) === "rest")
    expect(bootOf(run).x).toBeCloseTo(x, -1)
    expect(bootOf(run).y).toBeCloseTo(FLOOR)
    expect(run.hero.health).toBe(run.stats.health)
    // Then it pulls itself up again by its lace.
    playUntil(run, () => bootOf(run).y < FLOOR - 3 * CELL)
    expect(mood(run)).toBe("idle")
  })

  it("is stopped by a ledge over the hero's head", () => {
    const rows = ROOM.trim().split("\n")
    rows[7] = `#------${rows[7].slice(7)}`
    const run = over(rows.join("\n"))
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(run.stats.health)
    expect(bootOf(run).y).toBeLessThan(FLOOR - CELL)
  })

  it("hangs under a ledge that is high enough over the hero", () => {
    const rows = ROOM.trim().split("\n")
    rows[5] = `#------${rows[5].slice(7)}`
    const run = over(rows.join("\n"))
    expect(bootOf(run).y - bootOf(run).height).toBeGreaterThan(5 * CELL)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
  })

  it("harms nobody on its way up again", () => {
    const run = over()
    playUntil(run, () => mood(run) === "rest", {}, 120)
    run.hero.safeSteps = 0
    run.hero.x = bootOf(run).x
    const { health } = run.hero
    playUntil(run, () => mood(run) === "windup")
    expect(run.hero.health).toBe(health)
  })

  it("doesn't care who is under it", () => {
    const run = over()
    const { x } = bootOf(run)
    const beetle = createFoe("candleback", 7, x, FLOOR)
    run.rooms[run.at].foes.push(beetle)
    run.hero.x += 8 * CELL
    run.hero.safeSteps = 1000
    beetle.stunSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, 3)
    expect(beetle.health).toBeLessThan(foes.candleback.health)
  })

  it("loses its hold when it is hit while it hangs, and harms nobody then", () => {
    const run = over()
    hurtFoe(run, bootOf(run), 1, 1)
    play(run, {}, 90)
    expect(mood(run)).toBe("rest")
    expect(bootOf(run).y).toBeCloseTo(FLOOR)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("isn't held down for good by blows while it lies there", () => {
    const run = over()
    playUntil(run, () => mood(run) === "rest")
    hurtFoe(run, bootOf(run), 1, 1)
    playUntil(run, () => bootOf(run).y < FLOOR - 3 * CELL, {}, 120)
  })

  it("leaves alone who is far from its hook", () => {
    const run = runIn(ROOM)
    const { homeX } = bootOf(run)
    run.hero.x = 28 * CELL
    for (let i = 0; i < 400; i += 1) {
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
      expect(Math.abs(bootOf(run).x - homeX)).toBeLessThan(2 * CELL)
    }
  })
})
