import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { boxOf } from "@/src/sim/body"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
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
#............@.......I.........#
################################
`
const stoveOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => stoveOf(run).mood
const kind: FoeKind = foes.inglecrook

/** It has just begun to draw. */
const drawing = (picture = ROOM) => {
  const run = runIn(picture)
  run.hero.safeSteps = 10_000
  playUntil(run, () => mood(run) === "strike")
  return run
}

describe("the inglecrook", () => {
  it("draws in a hero that stands still", () => {
    const run = drawing()
    const { x } = run.hero
    play(run, {}, 30)
    expect(run.hero.x).toBeGreaterThan(x + CELL)
  })

  it("can be hit as high as it stretches before it opens", () => {
    const run = runIn(ROOM)
    const stove = stoveOf(run)
    const reach = () => Math.min(...boxesOf(stove).map(({ top }) => top))
    const standing = boxOf(stove).top
    expect(reach()).toBe(standing)
    playUntil(run, () => mood(run) === "windup")
    playUntil(run, () => reach() < standing - CELL, {}, 90)
    expect(mood(run)).toBe("windup")
  })

  it("draws nobody in before it has opened", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { x } = run.hero
    playUntil(run, () => mood(run) === "strike")
    expect(run.hero.x).toBe(x)
  })

  it("comes nearer to who is far away before it opens", () => {
    const run = runIn(ROOM)
    const stove = stoveOf(run)
    run.hero.x = stove.x - 9 * CELL
    const { x } = stove
    playUntil(run, () => mood(run) === "windup")
    expect(stove.x).toBeLessThan(x - CELL)
  })

  it("lets go of who runs from it", () => {
    const run = drawing()
    const { x } = run.hero
    play(run, { left: true }, 30)
    expect(run.hero.x).toBeLessThan(x)
  })

  it("draws nobody who is behind it", () => {
    const run = drawing()
    const x = stoveOf(run).x + 4 * CELL
    run.hero.x = x
    play(run, {}, 30)
    expect(run.hero.x).toBe(x)
  })

  it("draws nobody through a wall", () => {
    const run = drawing()
    const { grid } = run.rooms[run.at]
    const { x } = run.hero
    const column = Math.floor(x / CELL) + 2
    run.rooms[run.at].grid = grid.map((row) =>
      row.map((cell, i) => (i === column ? "solid" : cell)),
    )
    play(run, {}, 30)
    expect(run.hero.x).toBe(x)
  })

  it("burns whoever gets into its mouth, and then has had enough", () => {
    const run = drawing()
    run.hero.safeSteps = 0
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health, {}, 200)
    playUntil(run, () => mood(run) === "rest", {}, 20)
  })

  it("has its door slammed by a blow from the front, and is soft then", () => {
    const run = drawing()
    const stove = stoveOf(run)
    const usual = kind.softness?.(stove) ?? 1
    run.hero.x = stove.x - 2 * CELL
    run.hero.facing = 1
    playUntil(run, () => mood(run) === "rest", { attack: true }, 40)
    expect(kind.softness?.(stove)).toBeGreaterThan(usual)
  })

  it("draws in other foes, and burns them too", () => {
    const run = drawing()
    const stove = stoveOf(run)
    const other = createFoe("biter", 77, stove.x - 3 * CELL, stove.y)
    other.dazedSteps = 500
    run.rooms[run.at].foes.push(other)
    const { health } = other
    playUntil(run, () => other.health < health, { left: true }, 110)
  })

  it("chokes on what others have thrown", () => {
    const run = drawing()
    const stove = stoveOf(run)
    launch(run, {
      look: "blot",
      size: 30,
      damage: 5,
      gravity: 0.1,
      x: stove.x - 4 * CELL,
      y: stove.y - CELL,
      vx: -1,
      vy: 0,
    })
    playUntil(run, () => mood(run) === "rest", { left: true }, 80)
    expect(run.shots).toHaveLength(0)
    expect(kind.softness?.(stove)).toBeGreaterThan(1)
  })
})
