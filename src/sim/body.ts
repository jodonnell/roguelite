import { CELL, cellAt, type Grid } from "./grid"

/** Something that moves. Speeds are in pixels per step. */
export type Body = {
  /** The middle of its feet. */
  x: number
  y: number
  /** Where it was a step ago, so that it can be drawn between steps. */
  wasX: number
  wasY: number
  width: number
  height: number
  vx: number
  vy: number
  isGrounded: boolean
}

export type Box = Readonly<{
  left: number
  right: number
  top: number
  bottom: number
}>

export type Direction = 1 | -1

export const createBody = (
  x: number,
  y: number,
  width: number,
  height: number,
): Body => ({
  x,
  y,
  wasX: x,
  wasY: y,
  width,
  height,
  vx: 0,
  vy: 0,
  isGrounded: false,
})

export const boxOf = (body: Body): Box => ({
  left: body.x - body.width / 2,
  right: body.x + body.width / 2,
  top: body.y - body.height,
  bottom: body.y,
})

export const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/** A box that ends exactly at a cell's edge isn't in the next cell. */
const TINY = 0.001
/** A head that touches a corner by less than this slips past it. */
const CORNER_SLIP = 20

const firstCell = (from: number) => Math.floor((from + TINY) / CELL)
const lastCell = (to: number) => Math.floor((to - TINY) / CELL)

const hasSolid = (grid: Grid, box: Box): boolean => {
  for (let row = firstCell(box.top); row <= lastCell(box.bottom); row += 1) {
    for (
      let column = firstCell(box.left);
      column <= lastCell(box.right);
      column += 1
    ) {
      if (cellAt(grid, column, row) === "solid") return true
    }
  }
  return false
}

const moveAcross = (body: Body, grid: Grid): boolean => {
  if (body.vx === 0) return false
  body.x += body.vx
  const box = boxOf(body)
  if (!hasSolid(grid, box)) return false
  body.x =
    body.vx > 0
      ? lastCell(box.right) * CELL - body.width / 2
      : (firstCell(box.left) + 1) * CELL + body.width / 2
  body.vx = 0
  return true
}

const slipPastCorner = (body: Body, grid: Grid): boolean => {
  for (const shift of [CORNER_SLIP, -CORNER_SLIP]) {
    const box = boxOf({ ...body, x: body.x + shift })
    if (hasSolid(grid, box)) continue
    const edge = shift > 0 ? firstCell(box.left) : lastCell(box.right) + 1
    // Just as far as it has to, so that it doesn't jump aside.
    body.x = edge * CELL + (shift > 0 ? body.width : -body.width) / 2
    return true
  }
  return false
}

const rise = (body: Body, grid: Grid) => {
  body.y += body.vy
  const box = boxOf(body)
  if (!hasSolid(grid, box) || slipPastCorner(body, grid)) return
  body.y = (firstCell(box.top) + 1) * CELL + body.height
  body.vy = 0
}

const holds = (
  body: Body,
  grid: Grid,
  row: number,
  from: number,
  isFlying: boolean,
): boolean => {
  const { left, right } = boxOf(body)
  const isHeld = !isFlying && from <= row * CELL + TINY
  for (let column = firstCell(left); column <= lastCell(right); column += 1) {
    const cell = cellAt(grid, column, row)
    if (cell === "solid" || (cell === "platform" && isHeld)) return true
  }
  return false
}

const fall = (body: Body, grid: Grid, isFlying: boolean) => {
  const from = body.y
  body.y += body.vy
  const row = lastCell(body.y)
  if (!holds(body, grid, row, from, isFlying)) return
  body.y = row * CELL
  body.vy = 0
  body.isGrounded = true
}

/** Leaves a body where it is, and draws it so. */
export const holdStill = (body: Body) => {
  body.wasX = body.x
  body.wasY = body.y
}

/** Moves a body by its speed, and stops it at what is solid. */
export const moveBody = (
  body: Body,
  grid: Grid,
  /** Then no platform holds it. */
  isFlying = false,
): { hitWall: boolean } => {
  holdStill(body)
  body.isGrounded = false
  const hitWall = moveAcross(body, grid)
  if (body.vy < 0) rise(body, grid)
  else fall(body, grid, isFlying)
  return { hitWall }
}

/** Lets go of the platform that a body stands on. It can't of a floor. */
export const dropThrough = (body: Body, grid: Grid): boolean => {
  const { left, right } = boxOf(body)
  const row = firstCell(body.y)
  for (let column = firstCell(left); column <= lastCell(right); column += 1) {
    if (cellAt(grid, column, row) === "solid") return false
  }
  body.y += 1
  body.isGrounded = false
  return true
}

/** Whether the floor ends just ahead of a body that stands on it. */
export const isLedgeAhead = (
  body: Body,
  grid: Grid,
  direction: Direction,
): boolean => {
  const { left, right } = boxOf(body)
  const column = direction > 0 ? firstCell(right) : lastCell(left)
  const below = cellAt(grid, column, firstCell(body.y))
  return below !== "solid" && below !== "platform"
}
