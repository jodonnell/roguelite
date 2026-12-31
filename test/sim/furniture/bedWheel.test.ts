import { describe, expect, it } from "vitest"
import { BEDS } from "@/src/sim/furniture/bedWheel"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

/** The three beds are the first ledges, that on top is the first of them. */
const TOP = 0
const loft = (rows = {}) => roomWith("bedWheel", { 13: "1", ...rows }, 26)
const isAtRest = (run: Run) => pieceOf(run).state === ""
const turn = (run: Run, facing: 1 | -1) => {
  run.hero.facing = facing
  strikeAt(run)
  play(run, {}, 1)
  playUntil(run, isAtRest)
}
const middleOf = (run: Run, bed: number) => {
  const { left, right, y } = ledgeOf(run, bed)
  return { x: (left + right) / 2, y }
}
const places = (run: Run) =>
  Array.from({ length: BEDS }, (_, bed) => middleOf(run, bed))

describe("the wheel of beds", () => {
  it("has one bed on top, and the others below on each side", () => {
    const run = loft()
    const [top, ...others] = places(run)
    const { x } = pieceOf(run)
    expect(top.x).toBeCloseTo(x)
    expect(
      others.map((bed) => Math.sign(Math.round(bed.x - x))).sort(),
    ).toEqual([-1, 1])
    for (const bed of others) expect(bed.y).toBeGreaterThan(top.y + 6 * CELL)
  })

  it("turns by one bed at each blow, the way it is struck", () => {
    for (const facing of [1, -1] as const) {
      const run = loft()
      const before = places(run)
      turn(run, facing)
      const after = middleOf(run, TOP)
      const there = before.find(({ x }) => (x - before[TOP].x) * facing > CELL)
      expect(after.x).toBeCloseTo(there?.x ?? 0, 3)
      expect(after.y).toBeCloseTo(there?.y ?? 0, 3)
    }
  })

  it("isn't struck again while it turns", () => {
    const run = loft()
    strikeAt(run)
    play(run, {}, 10)
    strikeAt(run)
    playUntil(run, isAtRest)
    const { y } = middleOf(run, TOP)
    play(run, {}, 100)
    expect(middleOf(run, TOP).y).toBe(y)
  })

  it("takes the hero from a lower bed up to the top", () => {
    const run = loft()
    const low = places(run).findIndex(({ x }) => x < pieceOf(run).x - CELL)
    setOn(run, low)
    play(run, {}, 2)
    const { y } = run.hero
    turn(run, 1)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.y).toBeLessThan(y - 6 * CELL)
    expect(run.hero.y).toBeCloseTo(ledgeOf(run, low).y, 3)
  })

  it("can be turned by who lies on a bed", () => {
    const run = loft()
    setOn(run, 1)
    Object.assign(run.hero, { x: ledgeOf(run, 1).right - 70, facing: 1 })
    playUntil(run, () => !isAtRest(run), { attack: true }, 60)
  })

  it("knocks what flies out of its way", () => {
    const run = loft({ 6: "b" })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    const low = middleOf(run, 1)
    const hold = () => {
      Object.assign(foe, { x: low.x, y: low.y, vx: 0, vy: 0 })
      play(run, {}, 1)
    }
    for (let i = 0; i < 20; i += 1) hold()
    expect(foe.health).toBe(health)
    strikeAt(run)
    for (let i = 0; i < 70; i += 1) hold()
    expect(foe.health).toBeLessThan(health)
  })

  it("doesn't take the hero into a low ceiling", () => {
    const run = roomWith("bedWheel", { 8: "1" }, 26)
    const { x, y } = pieceOf(run)
    const room = run.rooms[run.at]
    const lower = y - 5 * CELL
    room.grid = room.grid.map((cells, row) =>
      row < lower / CELL ? cells.map(() => "solid" as const) : cells,
    )
    const which = places(run).findIndex((bed) => bed.x < x && bed.y > y)
    setOn(run, which)
    run.hero.facing = 1
    strikeAt(run)
    playUntil(run, (now) => {
      expect(now.hero.y - now.hero.height).toBeGreaterThanOrEqual(lower - 1)
      return isAtRest(now)
    })
  })
})
