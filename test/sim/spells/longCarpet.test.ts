import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { playUntil } from "@/test/sim/play"
import {
  cast,
  castNext,
  deedsOf,
  EMPTY,
  holding,
  lostBy,
  quietFoe,
  thingsOf,
} from "./cast"

const isRolledUp = ({ conjured }: Run) =>
  conjured.every(({ spell }) => spell !== "longCarpet")

const withFoes = (...ahead: number[]) => {
  const run = holding("longCarpet", EMPTY)
  const { x, y } = run.hero
  const foes = ahead.map((cells, i) =>
    createFoe("candleback", 5 + i, x + cells * CELL, y),
  )
  quietFoe(run, ...foes)
  return { run, foes }
}

describe("The Long Carpet", () => {
  it("rolls out along the ground, as far as that goes", () => {
    const { run } = withFoes()
    run.hero.x += 14 * CELL
    cast(run)
    playUntil(run, () => thingsOf(run, "lying").length > 0)
    const strips = thingsOf(run, "strip")
    expect(strips.length).toBeGreaterThan(2)
    for (const { x } of strips) expect(x).toBeLessThan(31 * CELL)
  })

  it("brings all who stand on it to the hero, off their feet", () => {
    const { run, foes } = withFoes(4, 8)
    cast(run)
    playUntil(run, isRolledUp)
    for (const foe of foes) {
      expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(3 * CELL)
      expect(foe.dazedSteps).toBeGreaterThan(0)
      expect(foe.health).toBeLessThan(10_000)
    }
  })

  it("does nothing to who stands behind the hero", () => {
    const { run, foes } = withFoes(-4)
    cast(run)
    playUntil(run, isRolledUp)
    expect(foes[0].x).toBeCloseTo(run.hero.x - 4 * CELL)
    expect(lostBy(run)).toBe(0)
  })

  it("is only a nuisance to one that is too heavy", () => {
    const { run } = withFoes()
    const { x, y } = run.hero
    const crab = createFoe("tollcrab", 5, x + 6 * CELL, y)
    quietFoe(run, crab)
    const at = crab.x
    cast(run)
    playUntil(run, isRolledUp)
    expect(crab.x).toBe(at)
    expect(lostBy(run)).toBeGreaterThan(0)
  })

  it("lies on the ground under a hero in the air", () => {
    const { run } = withFoes()
    const floor = run.hero.y
    run.hero.y -= 3 * CELL
    cast(run)
    playUntil(run, () => thingsOf(run, "strip").length > 0)
    expect(thingsOf(run, "strip")[0].y).toBe(floor)
  })

  it("costs nothing where there is no room for it", () => {
    const run = holding("longCarpet", EMPTY)
    run.hero.x = 31 * CELL - run.hero.width / 2
    expect(deedsOf(cast(run))).toEqual(["failed"])
  })

  it("pulls a bathtub along, over everybody", () => {
    const { run } = withFoes()
    castNext(run, "somebodysBathtub")
    playUntil(run, () => thingsOf(run, "standing").length > 0)
    const [tub] = thingsOf(run, "standing")
    const { x } = tub
    castNext(run, "longCarpet")
    playUntil(run, () => tub.vx < 0)
    playUntil(run, isRolledUp)
    expect(tub.x).toBeLessThan(x)
  })

  it("brings those too who are sewn to somebody on it", () => {
    const { run, foes } = withFoes(4, -6)
    castNext(run, "stitchInTime")
    playUntil(run, () => thingsOf(run, "sewn").length > 0)
    castNext(run, "longCarpet")
    playUntil(run, () => foes[1].dazedSteps > 0)
  })
})
