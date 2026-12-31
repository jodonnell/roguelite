import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  castNext,
  deedsOf,
  EMPTY,
  foeOf,
  holding,
  lostBy,
  quietFoe,
  thingsOf,
} from "./cast"

const doorsOf = (run: Run) => thingsOf(run, "door")
const areOpen = (run: Run) =>
  doorsOf(run).length === 2 && doorsOf(run).every(({ count }) => count > 0)

const opened = () => {
  const run = holding("sameDoorTwice", EMPTY)
  cast(run)
  playUntil(run, areOpen)
  const [near, far] = doorsOf(run)
  return { run, near, far }
}

describe("The Same Door Twice", () => {
  it("puts one door before the hero, and the other far away", () => {
    const { run, near, far } = opened()
    expect(Math.abs(near.x - run.hero.x)).toBeLessThan(3 * CELL)
    expect(Math.abs(far.x - near.x)).toBeGreaterThan(5 * CELL)
  })

  it("lets the hero out at the other one, as fast as it was", () => {
    const { run, near, far } = opened()
    playUntil(run, ({ hero }) => hero.x > near.x, { right: true })
    expect(Math.abs(run.hero.x - far.x)).toBeLessThan(2 * CELL)
    expect(run.hero.vx).toBeGreaterThan(0)
  })

  it("lets a foe out at the other one, and it doesn't know where it is", () => {
    const { run, near, far } = opened()
    const foe = createFoe("candleback", 5, near.x + 2 * CELL, near.y)
    quietFoe(run, foe)
    foe.stunSteps = 100
    foe.vx = -40
    playUntil(run, () => Math.abs(foe.x - far.x) < 2 * CELL)
    expect(foe.dazedSteps).toBeGreaterThan(0)
  })

  it("is too small for the boss", () => {
    const { run, near } = opened()
    const crab = createFoe("tollcrab", 5, near.x, near.y)
    quietFoe(run, crab)
    play(run, {}, 20)
    expect(crab.x).toBeCloseTo(near.x)
  })

  it("sends what is thrown at the hero to whoever stands at the other", () => {
    const { run, near, far } = opened()
    quietFoe(run, createFoe("candleback", 5, far.x - 3 * CELL, far.y))
    const y = near.y - 40
    const ball = { look: "ball", size: 30, damage: 10, gravity: 0 } as const
    launch(run, { ...ball, x: near.x + 3 * CELL, y, vx: -9, vy: 0 })
    const { health } = run.hero
    playUntil(run, () => lostBy(run) > 0)
    expect(run.hero.health).toBe(health)
  })

  it("lets a bathtub through, faster each time", () => {
    const run = holding("somebodysBathtub", EMPTY)
    cast(run)
    playUntil(run, () => thingsOf(run, "standing").length > 0)
    const [tub] = thingsOf(run, "standing")
    castNext(run, "sameDoorTwice")
    playUntil(run, areOpen)
    const [near, far] = doorsOf(run)
    Object.assign(tub, { x: near.x - 3 * CELL, vx: 20 })
    playUntil(run, () => Math.abs(tub.x - far.x) < 3 * CELL)
    expect(tub.vx).toBeGreaterThan(20)
    // And whom it has hit on its way, it hits again.
    expect(tub.struck).toEqual([])
  })

  it("shuts in the end", () => {
    const { run } = opened()
    playUntil(run, ({ conjured }) => conjured.length === 0)
  })

  it("costs nothing where there is no room for two", () => {
    const run = holding(
      "sameDoorTwice",
      `
#######
#.....#
#.....#
#..@..#
#######
`,
    )
    expect(deedsOf(cast(run))).toEqual(["failed"])
    expect(foeOf(run)).toBeUndefined()
  })
})
