import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  castNext,
  EMPTY,
  holding,
  LONG_HEALTH,
  lostBy,
  quietFoe,
  thingsOf,
} from "./cast"

/** A hall that is high enough for all of the tree. */
const TALL = EMPTY.trim()
  .split("\n")
  .flatMap((row, i) => (i === 1 ? Array(8).fill(row) : [row]))
  .join("\n")

const cellsOf = (run: Run) => run.rooms[run.at].grid.map((row) => row.join())
const isGrown = (run: Run) => thingsOf(run, "tree").length > 0

const grown = (picture = TALL) => {
  const run = holding("suddenTree", picture)
  const before = cellsOf(run)
  cast(run)
  playUntil(run, isGrown)
  return { run, before }
}

describe("A Tree, Suddenly", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "lifts the %s onto a branch",
    (name) => {
      const run = holding("suddenTree", TALL, heroes[name].stats)
      const { y } = run.hero
      cast(run)
      playUntil(
        run,
        ({ hero }) => isGrown(run) && hero.isGrounded && hero.y < y - CELL,
      )
    },
  )

  it("has branches, each to be reached from the one below", () => {
    const { run } = grown()
    const heights = thingsOf(run, "branch").map(({ y }) => run.hero.y - y)
    expect(heights.length).toBeGreaterThan(1)
    const rows = thingsOf(run, "branch").map(({ y }) => y / CELL)
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i - 1] - rows[i]).toBeLessThanOrEqual(3)
    }
  })

  it("is gone in the end, and the room is as it was", () => {
    const { run, before } = grown()
    expect(cellsOf(run)).not.toEqual(before)
    playUntil(run, ({ conjured }) => conjured.length === 0)
    expect(cellsOf(run)).toEqual(before)
  })

  it("leaves nothing behind in a room that the hero goes out of", () => {
    const { run, before } = grown()
    const { at } = run
    const [{ to, by }] = run.castle.rooms[at].exits
    enterRoom(run, to, by)
    expect(run.rooms[at].grid.map((row) => row.join())).toEqual(before)
  })

  it("has no branch where there is no room for it", () => {
    const { run, before } = grown(`
################################
#..............................#
#..............................#
#..........@...................#
################################
`)
    expect(cellsOf(run)).toEqual(before)
  })

  it("throws those aside who stand where it grows", () => {
    const run = holding("suddenTree", TALL)
    const { x, y } = run.hero
    quietFoe(run, createFoe("candleback", 5, x + CELL, y))
    run.hero.safeSteps = 100
    cast(run)
    playUntil(run, () => lostBy(run) > 0)
  })

  it("stops what is thrown with its trunk", () => {
    const { run } = grown()
    const [tree] = thingsOf(run, "tree")
    run.hero.x = tree.x - 5 * CELL
    const y = tree.y - 30
    const ball = { look: "ball", size: 30, damage: 10, gravity: 0 } as const
    launch(run, { ...ball, x: tree.x + 4 * CELL, y, vx: -9, vy: 0 })
    playUntil(run, ({ shots }) => shots.length === 0, {}, 60)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("burns if a wick is lit under it, and rains fire on the foes there", () => {
    const { run } = grown()
    const [tree] = thingsOf(run, "tree")
    playUntil(run, ({ hero }) => hero.isGrounded)
    castNext(run, "downToTheWick")
    playUntil(run, () => tree.count > 0)
    run.hero.x = tree.x - 8 * CELL
    const foe = createFoe("candleback", 5, tree.x + 1.5 * CELL, tree.y)
    quietFoe(run, foe)
    playUntil(run, () => foe.health < LONG_HEALTH)
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ conjured }) => conjured.length === 0)
    play(run, {}, 1)
  })
})
