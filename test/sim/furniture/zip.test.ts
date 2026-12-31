import { describe, expect, it } from "vitest"
import { zipCells, ZIP_CELLS } from "@/src/sim/furniture/zip"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const FLOOR = 8
/** The mark is over the first cell of the zip, which has a pocket under it. */
const coat = (rows = {}) => {
  const run = roomWith(
    "zip",
    { [FLOOR - 1]: "1" + ".".repeat(ZIP_CELLS - 1), ...rows },
    16,
  )
  const { grid } = run.rooms[run.at]
  grid[FLOOR].fill("solid", 1, 31)
  Object.assign(run.hero, { x: 2 * CELL, y: 15 * CELL, isGrounded: true })
  return run
}
const closed = (run: Run) => {
  const [{ row, from, to }] = zipCells(pieceOf(run))
  return run.rooms[run.at].grid[row]
    .slice(from, to)
    .filter((cell) => cell === "solid").length
}
const isStill = (run: Run) => pieceOf(run).vx === 0
const pull = (run: Run, facing: 1 | -1) => {
  run.hero.facing = facing
  strikeAt(run)
  playUntil(run, isStill)
}

describe("the zip", () => {
  it("opens behind its slider, and closes again behind it", () => {
    const run = coat()
    expect(closed(run)).toBe(ZIP_CELLS)
    run.hero.facing = 1
    strikeAt(run)
    play(run, {}, 40)
    expect(closed(run)).toBeLessThan(ZIP_CELLS)
    expect(closed(run)).toBeGreaterThan(0)
    playUntil(run, isStill)
    expect(closed(run)).toBe(0)
    pull(run, -1)
    expect(closed(run)).toBe(ZIP_CELLS)
  })

  it("sticks when it is struck the way it can't go", () => {
    const run = coat()
    pull(run, -1)
    expect(closed(run)).toBe(ZIP_CELLS)
  })

  it("lets fall whoever stands on it, but not who rides on the slider", () => {
    const falls = coat()
    falls.hero.x = pieceOf(falls).homeX + 6 * CELL
    falls.hero.y = FLOOR * CELL
    pull(falls, 1)
    playUntil(falls, ({ hero }) => hero.isGrounded)
    expect(falls.hero.y).toBeGreaterThan((FLOOR + 1) * CELL)

    const rides = coat()
    setOn(rides)
    pull(rides, 1)
    expect(rides.hero.y).toBe(ledgeOf(rides).y)
    expect(rides.hero.x).toBeGreaterThan(pieceOf(rides).homeX + 10 * CELL)
  })

  it("never closes on anybody: then it goes back", () => {
    const run = coat()
    pull(run, 1)
    const { homeX } = pieceOf(run)
    run.hero.facing = -1
    strikeAt(run)
    playUntil(run, () => {
      Object.assign(run.hero, {
        x: homeX + 8 * CELL,
        y: (FLOOR + 1) * CELL,
        vy: 0,
      })
      return isStill(run)
    })
    expect(pieceOf(run).x).toBeGreaterThan(homeX + 10 * CELL)
    expect(closed(run)).toBe(0)
  })

  it("hurts a foe that is in the way of the slider", () => {
    const run = coat({ 7: "1......c" + ".".repeat(ZIP_CELLS - 8) })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    foe.y = FLOOR * CELL
    pull(run, 1)
    expect(foe.health).toBeLessThan(health)
  })
})
