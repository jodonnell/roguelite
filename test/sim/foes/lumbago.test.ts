import { describe, expect, it } from "vitest"
import {
  DARK_REACH,
  isLit,
  LIGHT_HEIGHT,
  LIGHT_REACH,
  lightHalfAt,
  lumbago,
  WINDUP,
} from "@/src/sim/foes/lumbago"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..@......a....................#
################################
`
const lampOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => lampOf(run).mood
const dimming = () => {
  const run = runIn(ROOM)
  playUntil(run, () => mood(run) === "windup")
  return run
}

describe("the lumbago", () => {
  it("hurts who stands in the dark when its light goes out", () => {
    const run = dimming()
    const { health } = run.hero
    playUntil(run, () => mood(run) === "strike")
    play(run, {}, 2)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("does nothing to who comes into its light", () => {
    const run = dimming()
    const { health } = run.hero
    playUntil(run, () => mood(run) === "rest", { right: true }, 400)
    expect(run.hero.health).toBe(health)
  })

  it("leaves even the slowest hero time to get there", () => {
    const run = dimming()
    const slowest = Math.min(
      ...Object.values(heroes).map(({ stats }) => stats.speed),
    )
    const start = lampOf(run).moodSteps
    let steps = 0
    playUntil(run, () => {
      steps += 1
      return mood(run) !== "windup"
    })
    // It begins only at a hero that is within the dark.
    const way = DARK_REACH - LIGHT_REACH
    expect((steps - start) * slowest).toBeGreaterThan(way * 1.2)
  })

  it("reaches nobody beyond the edge of the dark", () => {
    const run = dimming()
    const { health } = run.hero
    playUntil(run, () => {
      run.hero.x = lampOf(run).x + DARK_REACH + CELL
      return mood(run) === "rest"
    })
    expect(run.hero.health).toBe(health)
  })

  it("asks nobody whose friend they are", () => {
    const run = dimming()
    const { x, y } = lampOf(run)
    const [near, far] = [CELL, 6 * CELL].map((away, i) => {
      const foe = createFoe("omnibus", 10 + i, x + away, y)
      foe.stunSteps = 400
      return foe
    })
    const { health } = near
    run.rooms[run.at].foes.push(near, far)
    playUntil(run, () => mood(run) === "rest")
    expect(near.health).toBe(health)
    expect(far.health).toBeLessThan(health)
  })

  it("isn't put off by a blow", () => {
    const run = dimming()
    const lamp = lampOf(run)
    Object.assign(run.hero, { x: lamp.x - CELL, facing: 1 })
    const { health } = lamp
    play(run, { attack: true }, 12)
    expect(lamp.health).toBeLessThan(health)
    playUntil(run, () => mood(run) !== "windup")
    expect(mood(run)).toBe("strike")
  })

  it("is soft while its back is out", () => {
    const run = dimming()
    playUntil(run, () => mood(run) === "rest")
    expect(lumbago.softness?.(lampOf(run))).toBeGreaterThan(1.2)
  })

  it("harms nobody by its touch, as one is meant to stand there", () => {
    const run = runIn(ROOM)
    run.hero.x = lampOf(run).x
    const { health } = run.hero
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(health)
  })

  it("gives light in a cone: wide at its feet, narrow under its shade", () => {
    const lamp = lampOf(runIn(ROOM))
    const beside = (aside: number, up: number) =>
      isLit(lamp, { x: lamp.x + aside, y: lamp.y - up })
    const nearTop = LIGHT_HEIGHT * 0.9
    expect(beside(LIGHT_REACH * 0.9, 0)).toBe(true)
    expect(beside(-LIGHT_REACH * 0.9, 0)).toBe(true)
    expect(beside(LIGHT_REACH * 0.9, nearTop)).toBe(false)
    expect(beside(lightHalfAt(nearTop) * 0.9, nearTop)).toBe(true)
    // Nobody sits on top of a lamp to read.
    expect(beside(0, LIGHT_HEIGHT * 1.1)).toBe(false)
  })

  it("can be hit as high as it stretches, and as deep as it bends", () => {
    const lamp = lampOf(runIn(ROOM))
    const topOf = () =>
      lamp.y - Math.min(...boxesOf(lamp).map(({ top }) => top))
    const stands = topOf()
    Object.assign(lamp, { mood: "windup", moodSteps: WINDUP.stretches + 1 })
    expect(topOf()).toBeGreaterThan(stands * 1.2)
  })

  it("has to rest its back now and then, while nobody is near", () => {
    const run = runIn(ROOM)
    const lamp = lampOf(run)
    run.hero.x = lamp.x + 60 * CELL
    const seen = new Set<boolean>()
    for (let i = 0; i < 600; i += 1) {
      lamp.hitWall = false
      lumbago.act(lamp, run)
      run.step += 1
      seen.add(lamp.vx === 0)
    }
    expect(seen).toEqual(new Set([true, false]))
  })
})
