import { describe, expect, it } from "vitest"
import { type Box, isLedgeAhead } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe } from "@/src/sim/stepFoes"
import { foesOf } from "./look"
import { play, runIn } from "./play"

const HALL = `
########################################
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......@...............................#
########################################
`
const SHELF = `
########################################
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#...................--------...........#
#......................................#
#......@...............................#
########################################
`
type Placed = readonly [kind: FoeName, column: number, row?: number]

/** Foes at these cells, and a hero whom nothing hurts. */
const stand = (picture: string, placed: readonly Placed[]) => {
  const run = runIn(picture)
  run.hero.safeSteps = 1e6
  foesOf(run).push(
    ...placed.map(([kind, column, row = 10], i) =>
      createFoe(kind, i + 1, column * CELL, row * CELL),
    ),
  )
  return run
}

const hull = (foe: Foe): Box => {
  const boxes = boxesOf(foe)
  return {
    left: Math.min(...boxes.map(({ left }) => left)),
    right: Math.max(...boxes.map(({ right }) => right)),
    top: Math.min(...boxes.map(({ top }) => top)),
    bottom: Math.max(...boxes.map(({ bottom }) => bottom)),
  }
}
/** How much of the smaller one is before or behind the other, from 0 to 1. */
const shared = (run: Run) => {
  const [a, b] = foesOf(run).map(hull)
  const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  const size = ({ left, right, top, bottom }: Box) =>
    (right - left) * (bottom - top)
  return (Math.max(0, wide) * Math.max(0, high)) / Math.min(size(a), size(b))
}
const SOON = 240

describe("foes that only wait", () => {
  it.each<readonly [FoeName, FoeName]>([
    ["buttress", "sockdolager"],
    ["buttress", "buttress"],
    ["rodomontade", "rodomontade"],
  ])("step out of each other: a %s and a %s", (one, other) => {
    const run = stand(HALL, [
      [one, 28],
      [other, 29],
    ])
    expect(shared(run)).toBeGreaterThan(0.3)
    play(run, {}, SOON)
    // Their sides may still touch.
    expect(shared(run)).toBeLessThan(0.05)
  })

  it("make room for one that winds up, in the air too", () => {
    const run = stand(HALL, [
      ["buttress", 12],
      ["dandelord", 13, 8],
    ])
    const [goat, clock] = foesOf(run)
    const before = clock.x
    for (let step = 0; step < SOON; step += 1) {
      setMood(goat, "windup")
      goat.moodSteps = 40
      play(run, {}, 1)
      if (clock.mood !== "idle") break
    }
    expect(
      Math.abs(clock.x - before) + Math.abs(clock.y - 8 * CELL),
    ).toBeGreaterThan(CELL)
    expect(shared(run)).toBeLessThan(0.1)
  })

  it("don't step off their floor for it", () => {
    const run = stand(SHELF, [
      ["rodomontade", 21, 7],
      ["rodomontade", 21.5, 7],
    ])
    play(run, {}, SOON)
    for (const foe of foesOf(run)) expect(foe.y).toBe(7 * CELL)
    expect(isLedgeAhead(foesOf(run)[0], run.rooms[run.at].grid, 1)).toBe(false)
  })

  it("leave a sleeper alone, and aren't moved by one", () => {
    const run = stand(HALL, [["buttress", 28]])
    const [goat] = foesOf(run)
    const alone = stand(HALL, [["buttress", 28]])
    foesOf(run).push({ ...createFoe("buttress", 9, 29 * CELL, 10 * CELL) })
    foesOf(run)[1].isAsleep = true
    play(run, {}, 30)
    play(alone, {}, 30)
    expect(goat.x).toBe(foesOf(alone)[0].x)
  })
})

describe("one of a swarm", () => {
  it("doesn't begin before somebody large, where it would be lost", () => {
    const run = stand(HALL, [
      ["sockdolager", 9],
      ["dingle", 9, 5],
    ])
    const [, bell] = foesOf(run)
    let begun = 0
    for (let step = 0; step < 900; step += 1) {
      const was = bell.mood
      play(run, {}, 1)
      if (was !== "idle" || bell.mood !== "windup") continue
      begun += 1
      const [large, small] = foesOf(run).map(hull)
      const isBefore =
        small.left < large.right &&
        small.right > large.left &&
        small.top < large.bottom &&
        small.bottom > large.top
      if (isBefore) expect(shared(run)).toBeLessThan(0.5)
    }
    expect(begun).toBeGreaterThan(0)
  })
})
