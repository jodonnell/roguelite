import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  castNext,
  EMPTY,
  foeOf,
  holding,
  LONG_HEALTH,
  lostBy,
  quietFoe,
  thingsOf,
} from "./cast"

const isOver = (run: Run) => thingsOf(run, "over").length > 0
const isDone = (run: Run) => run.conjured.length === 0

const turnedOver = (kind: FoeName, up = 0) => {
  const run = holding("wrongWayUp", EMPTY)
  const { x, y } = run.hero
  quietFoe(run, createFoe(kind, 5, x + 4 * CELL, y - up * CELL))
  const from = foeOf(run).y
  cast(run)
  playUntil(run, isOver)
  return { run, foe: foeOf(run), from }
}

describe("The Wrong Way Up", () => {
  it("has whoever stands there fall to the ceiling, and down again", () => {
    const { run, foe, from } = turnedOver("candleback")
    playUntil(run, () => !isOver(run))
    expect(from - foe.y).toBeGreaterThan(3 * CELL)
    const before = lostBy(run)
    playUntil(run, isDone)
    expect(foe.isGrounded).toBe(true)
    expect(lostBy(run)).toBeGreaterThan(before)
    expect(foe.dazedSteps).toBeGreaterThan(0)
  })

  it("has whoever flies fall to the floor", () => {
    const { run, foe, from } = turnedOver("moonbob", 2)
    // One as heavy as that isn't moved.
    expect(foe.y).toBeCloseTo(from, -1)
    const other = turnedOver("overdue", 4)
    playUntil(other.run, () => other.foe.y > other.from + 3 * CELL)
    expect(lostBy(run)).toBeGreaterThan(0)
    playUntil(other.run, () => lostBy(other.run) > 0)
  })

  it("hurts the boss, and leaves it where it is", () => {
    const { run, foe } = turnedOver("tollcrab")
    const { y } = foe
    playUntil(run, isDone)
    expect(foe.health).toBeLessThan(LONG_HEALTH)
    expect(foe.y).toBeCloseTo(y)
  })

  it("leaves the hero on its feet, and carries off what is thrown at it", () => {
    const run = holding("wrongWayUp", EMPTY)
    const { x, y } = run.hero
    cast(run)
    playUntil(run, isOver)
    launch(run, {
      look: "ball",
      size: 30,
      damage: 10,
      gravity: 0,
      x: x + 8 * CELL,
      y: y - 20,
      vx: -7,
      vy: 0,
    })
    const { health } = run.hero
    play(run, {}, 90)
    expect(run.hero).toMatchObject({ health, y })
  })

  it("drops a bathtub on them once more", () => {
    const run = holding("somebodysBathtub", EMPTY)
    cast(run)
    playUntil(run, () => thingsOf(run, "standing").length > 0)
    const [tub] = thingsOf(run, "standing")
    castNext(run, "wrongWayUp")
    playUntil(run, () => tub.look === "falling")
    quietFoe(run, createFoe("candleback", 5, tub.x, run.hero.y))
    playUntil(run, () => tub.look === "standing")
    expect(lostBy(run)).toBeGreaterThan(0)
  })
})
