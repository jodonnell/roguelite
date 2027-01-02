import { describe, expect, it } from "vitest"
import {
  type Body,
  canDrop,
  createBody,
  dropThrough,
  isLedgeAhead,
  moveBody,
} from "@/src/sim/body"
import { CELL, type Cell, type Grid } from "@/src/sim/grid"

const CELLS: Record<string, Cell> = {
  ".": "empty",
  "#": "solid",
  "-": "platform",
}
const gridOf = (...rows: string[]): Grid =>
  rows.map((row) => [...row].map((mark) => CELLS[mark]))

/** A body whose feet are in the middle of a cell's lower edge. */
const bodyIn = (column: number, row: number, size: Partial<Body> = {}) => ({
  ...createBody((column + 0.5) * CELL, (row + 1) * CELL, CELL / 2, CELL),
  ...size,
})

const moveFor = (steps: number, body: Body, grid: Grid, gravity = 0) => {
  let hitWall = false
  for (let i = 0; i < steps; i += 1) {
    body.vy += gravity
    hitWall = moveBody(body, grid).hitWall || hitWall
  }
  return hitWall
}

describe("a moving body", () => {
  const room = gridOf("......", ".....#", "..--.#", ".....#", "######")
  const floor = 4 * CELL

  it("falls onto the floor and stays there", () => {
    const body = bodyIn(0, 0)
    moveFor(100, body, room, 1)
    expect(body.isGrounded).toBe(true)
    expect(body.y).toBe(floor)
  })

  it("stops at a wall however fast it is flung, and stays out of that", () => {
    const thick = gridOf("......##", "......##", "########")
    for (const speed of [0.5, 1.2, 2, 3.5]) {
      const body = { ...bodyIn(3, 1), vx: speed * CELL }
      expect(moveFor(6, body, thick)).toBe(true)
      expect(body.x + body.width / 2).toBe(6 * CELL)
    }
  })

  it("stops at a ceiling and a floor however fast it is flung at them", () => {
    const rows = ["######", "......", "######", "......", "......", "......"]
    const thin = gridOf(...rows, "######", "......", "......", "######")
    for (const speed of [0.5, 1.2, 2, 3.5]) {
      const up = { ...bodyIn(2, 5), vy: -speed * CELL }
      moveFor(6, up, thin)
      expect(up.y - up.height).toBe(3 * CELL)
      const down = { ...bodyIn(2, 3), vy: speed * CELL }
      moveFor(6, down, thin)
      expect(down.y).toBe(6 * CELL)
    }
  })

  it("isn't put through what it is stuck in when it goes the other way", () => {
    const body = { ...bodyIn(4, 3), vx: -1 }
    // Its right side is in the wall.
    body.x = 5 * CELL - 4
    const { x } = body
    moveBody(body, room)
    expect(Math.abs(body.x - x)).toBeLessThanOrEqual(1)
  })

  it("stops at a wall and says so", () => {
    const body = bodyIn(1, 3, { vx: 10 })
    expect(moveFor(100, body, room)).toBe(true)
    expect(body.x + body.width / 2).toBe(5 * CELL)
    expect(body.vx).toBe(0)
  })

  it("lands on a platform from above", () => {
    const body = bodyIn(2, 0)
    moveFor(100, body, room, 1)
    expect(body.y).toBe(2 * CELL)
  })

  it("rises through a platform from below", () => {
    const body = bodyIn(2, 3, { vy: -10 })
    moveFor(20, body, room)
    expect(body.y).toBeLessThan(2 * CELL)
  })

  it("drops through a platform when it wants to, but not through a floor", () => {
    const body = bodyIn(2, 1, { isGrounded: true })
    expect(dropThrough(body, room)).toBe(true)
    moveFor(100, body, room, 1)
    expect(body.y).toBe(floor)
    expect(dropThrough(body, room)).toBe(false)
  })

  it("knows whether it could drop, and stays where it is", () => {
    const over = (column: number, row: number) =>
      bodyIn(column, row, { isGrounded: true })
    expect(canDrop(over(2, 1), room)).toBe(true)
    expect(canDrop(over(2, 3), room)).toBe(false)
    expect(canDrop({ ...over(2, 1), isGrounded: false }, room)).toBe(false)
    const mixed = gridOf("....", "....", "#--#")
    expect(canDrop({ ...over(1, 1), x: 1 * CELL }, mixed)).toBe(false)
  })

  it("bumps its head on a ceiling", () => {
    const body = bodyIn(1, 1, { vy: -10 })
    moveFor(100, body, gridOf("###", "...", "###"))
    expect(body.y - body.height).toBe(CELL)
    expect(body.vy).toBe(0)
  })

  it("slips past a corner that its head only just touches", () => {
    const grid = gridOf("...", "#..", "...", "###")
    const body = bodyIn(1, 2, { vy: -10 })
    body.x = CELL + body.width / 2 - 5
    moveFor(20, body, grid)
    expect(body.y).toBeLessThan(CELL)
  })

  it("goes out through an opening in the edge of the room", () => {
    const body = bodyIn(0, 3, { vx: -10 })
    moveFor(20, body, room)
    expect(body.x).toBeLessThan(0)
  })

  it("sees a ledge ahead of it, on the side it goes to", () => {
    const grid = gridOf("....", "##..")
    const body = bodyIn(1, 0)
    body.x = 2 * CELL - body.width / 2
    expect(isLedgeAhead(body, grid, 1)).toBe(true)
    expect(isLedgeAhead(body, grid, -1)).toBe(false)
  })

  it("remembers where it was before it moved", () => {
    const body = bodyIn(1, 3, { vx: 10 })
    const from = body.x
    moveBody(body, room)
    expect(body.wasX).toBe(from)
    expect(body.x).toBeGreaterThan(from)
  })
})
