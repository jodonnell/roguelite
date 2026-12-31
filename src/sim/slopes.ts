import type { Box, Direction } from "./body"
import {
  CELL,
  cellAt,
  type Grid,
  isSlope,
  isStoneAt,
  slantsIn,
  isThin,
  SLOPES,
} from "./grid"

/*
 * On a slope, a body stands on the middle of its feet: that is where the ground is
 * looked for. Its corners may reach into the ground on the higher side, as they do
 * in the picture. Where there is no slope near, none of this has any part in how
 * something moves: see `body.ts`.
 */

/** The ground under a body, as far as one can walk on it to both sides. */
export type Ground = Readonly<{
  /** How high it is under the middle of the body. */
  y: number
  /** How it rises to the right there. */
  tilt: number
  /** From which row on a column belongs to this ground, and is in nobody's way. */
  rows: ReadonlyMap<number, number>
  /** The first and the last column that it goes to. */
  first: number
  last: number
}>

/** A box that ends exactly at a cell's edge isn't in the next cell. */
const TINY = 0.001

/** The first ground in a column, from one height down to another. */
const footingAt = (grid: Grid, x: number, from: number, to: number) => {
  const column = Math.floor(x / CELL)
  for (let row = Math.floor(from / CELL); row * CELL < to; row += 1) {
    const cell = cellAt(grid, column, row)
    const top = row * CELL
    if (isSlope(cell)) {
      const [left, right] = SLOPES[cell]
      const y = top + left + (right - left) * (x / CELL - column)
      return y >= from ? { column, row, y, left, right } : null
    }
    if (cell !== "solid") continue
    return top >= from ? { column, row, y: top, left: 0, right: 0 } : null
  }
  return null
}

/** The cell in a column where ground that ends at a height goes on. */
const nextTo = (grid: Grid, column: number, y: number, way: Direction) => {
  const near = way > 0 ? 0 : 1
  for (const row of [Math.ceil(y / CELL) - 1, Math.floor(y / CELL)]) {
    const cell = cellAt(grid, column, row)
    const top = row * CELL
    if (isSlope(cell) && top + SLOPES[cell][near] === y) {
      return { row, y: top + SLOPES[cell][1 - near], isThin: false }
    }
    const isFlat = top === y && (cell === "solid" || isThin(cell))
    if (!isFlat) continue
    const above = cellAt(grid, column, row - 1)
    if (above === "solid" || isSlope(above)) return null
    return { row, y, isThin: isThin(cell) }
  }
  return null
}

/**
 * How high the ground is at a place, for who walks there from another without
 * leaving it: over slopes, but no ledges. Null if there is no such way.
 */
export const walkTo = (
  grid: Grid,
  from: Readonly<{ x: number; y: number }>,
  x: number,
): number | null => {
  const start = footingAt(grid, from.x, from.y - 1, from.y + 1)
  const way = x < from.x ? -1 : 1
  const last = Math.floor(x / CELL)
  let at = Math.floor(from.x / CELL)
  let row = start?.row ?? Math.round(from.y / CELL)
  let height = row * CELL + (start ? (way > 0 ? start.right : start.left) : 0)
  while (at !== last) {
    at += way
    const next = nextTo(grid, at, height, way)
    if (!next) return null
    row = next.row
    height = next.y
  }
  const cell = cellAt(grid, last, row)
  if (!isSlope(cell)) return row * CELL
  const [left, right] = SLOPES[cell]
  return row * CELL + left + (right - left) * (x / CELL - last)
}

type Footing = NonNullable<ReturnType<typeof footingAt>>
type Found = Ground & Readonly<{ hasSlope: boolean }>

/** Follows ground from one place to both sides, as far as a body is over it. */
const spread = (grid: Grid, { left, right }: Box, footing: Footing): Found => {
  const { column, row, y } = footing
  const rows = new Map([[column, row]])
  let hasSlope = footing.left !== footing.right
  /** Follows the ground to one side, and tells how far it goes. */
  const follow = (way: Direction) => {
    let height = row * CELL + (way > 0 ? footing.right : footing.left)
    const isUnder = (at: number) =>
      way > 0 ? at * CELL < right - TINY : (at + 1) * CELL > left + TINY
    for (let at = column + way; isUnder(at); at += way) {
      const next = nextTo(grid, at, height, way)
      if (!next) return at - way
      if (next.y !== height) hasSlope = true
      if (!next.isThin) rows.set(at, next.row)
      height = next.y
    }
    return way * Infinity
  }
  const first = follow(-1)
  const last = follow(1)
  const tilt = (footing.left - footing.right) / CELL
  return { y, tilt, rows, first, last, hasSlope }
}

/**
 * The ground beside its middle that a body still has a corner on, past the end of
 * it. It stands there as on any ledge: as high as the end is.
 */
const endUnder = (
  grid: Grid,
  box: Box,
  way: Direction,
  from: number,
  to: number,
): Found | null => {
  const isUnder = (at: number) =>
    way > 0 ? at * CELL < box.right - TINY : (at + 1) * CELL > box.left + TINY
  for (let at = from; isUnder(at); at += way) {
    const x = way > 0 ? at * CELL : (at + 1) * CELL - TINY
    // What is higher than its feet is a wall, and nothing behind that holds it.
    if (isStoneAt(grid, x, box.bottom - 3 * TINY)) return null
    const footing = footingAt(grid, x, box.bottom - 2 * TINY, to)
    if (!footing) continue
    const y = footing.row * CELL + (way > 0 ? footing.left : footing.right)
    return { ...spread(grid, box, footing), y, tilt: 0 }
  }
  return null
}

/**
 * Finds the ground under a body, from no higher than `from`. Tells of it only if
 * there is a slope in it.
 */
export const groundUnder = (
  grid: Grid,
  box: Box,
  from: number,
): Ground | null => {
  if (!slantsIn(grid).slopes) return null
  const { left, right, bottom } = box
  const x = (left + right) / 2
  const middle = Math.floor(x / CELL)
  const to = bottom + right - x + CELL
  const footing = footingAt(grid, x, from - TINY, to)
  const under = footing && spread(grid, box, footing)
  const first = Math.min(middle, under?.first ?? middle) - 1
  const last = Math.max(middle, under?.last ?? middle) + 1
  // What is highest holds it.
  let ground = under
  const before = endUnder(grid, box, -1, first, to)
  if (before && !(ground && ground.y <= before.y)) ground = before
  const after = endUnder(grid, box, 1, last, to)
  if (after && !(ground && ground.y <= after.y)) ground = after
  return ground?.hasSlope ? ground : null
}
