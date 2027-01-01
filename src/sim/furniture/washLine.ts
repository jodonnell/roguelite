import type { Box } from "@/src/sim/body"
import { dropFrom } from "@/src/sim/foes/bridegoneFalls"
import { CELL, type Grid, isSlope } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** It hangs slack for so long after a post was struck. */
const SLACK_STEPS = 170
const POST_HALF = 30

/** The cells of the line itself: under its marks. */
const cellsOf = ({ homeX, homeY, length }: Piece) => {
  const from = Math.round(homeX / CELL - length / 2)
  return { row: homeY / CELL, from, to: from + length }
}

const floorUnder = (grid: Grid, column: number, from: number): number => {
  for (let row = from; row < grid.length; row += 1) {
    const cell = grid[row][column]
    if (cell === "solid" || isSlope(cell)) return row * CELL
  }
  return grid.length * CELL
}

/** Where its two posts stand, and how far down. */
export const postsOf = (piece: Piece, grid: Grid) => {
  const { row, from, to } = cellsOf(piece)
  return [from, to].map((column) => ({
    x: column * CELL,
    top: piece.homeY,
    bottom: floorUnder(grid, column, row + 1),
  }))
}

const boxes = (piece: Piece, run: Run): Box[] =>
  postsOf(piece, run.rooms[run.at].grid).map(({ x, top, bottom }) => ({
    left: x - POST_HALF,
    right: x + POST_HALF,
    top,
    bottom,
  }))

const hang = (piece: Piece, run: Run, cell: "platform" | "empty") => {
  const { row, from, to } = cellsOf(piece)
  run.rooms[run.at].grid[row].fill(cell, from, to)
}

/**
 * A line with the washing of the whole castle, between two posts. It holds who runs
 * along it. Whoever strikes one of its posts lets it go slack for a while.
 */
export const washLine: FurnitureKind = {
  stones: (piece) => [cellsOf(piece)],
  boxes,
  asks: (piece, run) => (piece.state === "" ? boxes(piece, run) : []),
  struck(piece, run) {
    if (piece.state === "slack") return
    setState(piece, "slack")
    hang(piece, run, "empty")
    tell(run, piece, "slack")
    dropFrom(run, piece)
  },
  step(piece, run) {
    if (piece.state !== "slack" || piece.steps < SLACK_STEPS) return
    setState(piece, "")
    hang(piece, run, "platform")
    tell(run, piece, "taut")
  },
}
