import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { matOf } from "@/src/sim/foes/crumbailiff"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..@............r..............#
################################
`
const FLOOR = 6 * CELL
const bailiffOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => bailiffOf(run).mood
const matIn = (run: Run) => matOf(bailiffOf(run), run.rooms[run.at].grid)

/** Has the hero stand here, whatever happens to it. */
const standAt = (run: Run, x: number, y = FLOOR) =>
  Object.assign(run.hero, { x, y, vx: 0, vy: 0, safeSteps: 100 })

/** The hero stays at a place until something is so. */
const waitAt = (run: Run, x: number, until: (run: Run) => boolean) =>
  playUntil(run, (now) => {
    if (until(now)) return true
    standAt(now, x)
    return false
  })

describe("the crumbailiff", () => {
  it("lets be whoever keeps off its mat", () => {
    const run = runIn(ROOM)
    const { left } = matIn(run)
    for (let i = 0; i < 600; i += 1) {
      standAt(run, left - run.hero.width)
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("can't be hit by a sword from beside its mat", () => {
    const run = runIn(ROOM)
    const { left } = matIn(run)
    const beside = left - 5
    waitAt(run, beside, ({ step }) => step > 200)
    const { health } = bailiffOf(run)
    for (let i = 0; i < 300; i += 1) {
      standAt(run, beside)
      play(run, { attack: i % 40 === 0 }, 1)
    }
    expect(bailiffOf(run).health).toBe(health)
  })

  it("never leaves its mat by itself", () => {
    const run = runIn(ROOM)
    const { left, right } = matIn(run)
    for (let i = 0; i < 900; i += 1) {
      standAt(run, i < 450 ? left + CELL : right - CELL)
      play(run, {}, 1)
      expect(bailiffOf(run).x).toBeGreaterThanOrEqual(left)
      expect(bailiffOf(run).x).toBeLessThanOrEqual(right)
    }
  })

  it("rolls its pin to the edge of the mat, and it comes back", () => {
    const run = runIn(ROOM)
    const { left } = matIn(run)
    waitAt(run, left + CELL, () => mood(run) === "strike")
    const pins: number[] = []
    waitAt(run, left + CELL, () => {
      if (mood(run) === "strike") pins.push(bailiffOf(run).aimX)
      return mood(run) === "rest"
    })
    const farthest = pins.indexOf(Math.min(...pins))
    expect(pins[farthest]).toBeLessThan(left + CELL)
    expect(pins[farthest]).toBeGreaterThanOrEqual(left)
    expect(pins.at(-1)).toBeGreaterThan(left + 1.5 * CELL)
  })

  it("hurts with its pin who doesn't jump it", () => {
    const run = runIn(ROOM)
    const { left } = matIn(run)
    waitAt(run, left + CELL, () => mood(run) === "strike")
    run.hero.safeSteps = 0
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health, {}, 60)
  })

  it("can't be hit by its pin, which is hard", () => {
    const run = runIn(ROOM)
    const { left } = matIn(run)
    waitAt(run, left + CELL, () => mood(run) === "strike")
    waitAt(run, left + CELL, () => bailiffOf(run).aimX < left + 2 * CELL)
    const { aimX, aimY } = bailiffOf(run)
    const at = { left: aimX - 1, right: aimX + 1, top: aimY - 9, bottom: aimY }
    expect(boxesOf(bailiffOf(run)).some((box) => overlaps(box, at))).toBe(false)
  })

  describe("thrown off its mat", () => {
    const thrownOff = () => {
      const run = runIn(ROOM)
      const bailiff = bailiffOf(run)
      const { left } = matIn(run)
      bailiff.x = left - CELL
      standAt(run, left - 5 * CELL)
      play(run, {}, 2)
      return { run, bailiff, left }
    }

    it("does no harm, and runs home", () => {
      const { run, bailiff, left } = thrownOff()
      run.hero.safeSteps = 0
      Object.assign(run.hero, { x: bailiff.x, y: FLOOR })
      const { health } = run.hero
      expect(overlaps(boxOf(run.hero), boxOf(bailiff))).toBe(true)
      play(run, {}, 5)
      expect(run.hero.health).toBe(health)
      playUntil(run, () => bailiff.x > left && mood(run) === "idle")
    })

    it("is hurt twice as much", () => {
      const lost = (isOff: boolean) => {
        const { run, bailiff, left } = thrownOff()
        if (!isOff) {
          bailiff.x = left + CELL
          play(run, {}, 3)
          expect(mood(run)).toBe("idle")
        }
        standAt(run, bailiff.x - 1.5 * CELL)
        run.hero.facing = 1
        play(run, { attack: true }, 12)
        return foes.crumbailiff.health - bailiff.health
      }
      expect(lost(true)).toBe(2 * lost(false))
    })
  })

  it("has a mat that ends where its floor does", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..................#
#.......r..........#
#......-----.......#
#..@...............#
####################
`)
    const { left, right } = matIn(run)
    expect(left).toBeGreaterThanOrEqual(7 * CELL)
    expect(right).toBeLessThanOrEqual(12 * CELL)
  })

  it("has lost all if it can't get back up to its mat", () => {
    const run = runIn(ROOM)
    const bailiff = bailiffOf(run)
    bailiff.homeY -= 3 * CELL
    play(run, {}, 600)
    expect(mood(run)).toBe("rest")
  })
})
