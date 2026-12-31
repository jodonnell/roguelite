/** A room is a grid of square cells, this many pixels wide. */
export const CELL = 60
/** A room is a whole number of screens wide and high, and a screen this many cells. */
export const SCREEN_COLUMNS = 32
export const SCREEN_ROWS = 18
export const SCREEN_WIDTH = SCREEN_COLUMNS * CELL
export const SCREEN_HEIGHT = SCREEN_ROWS * CELL

/**
 * A platform holds what comes from above, and lets the rest through. So
 * does a leaf, as long as it is there: see `leaves.ts`.
 */
export type Cell = "empty" | "solid" | "platform" | "leaf" | "spikes"

/** The cells of a room, row by row from the top. */
export type Grid = readonly (readonly Cell[])[]

const SPIKES_TOP = CELL / 3

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value))

/** Beyond its edge a room goes on as it is at the edge: a doorway stays open. */
export const cellAt = (grid: Grid, column: number, row: number): Cell => {
  const cells = grid[clamp(row, grid.length - 1)]
  return cells[clamp(column, cells.length - 1)]
}

/** Whether a cell holds what comes from above, but nothing from below. */
export const isThin = (cell: Cell) => cell === "platform" || cell === "leaf"

/** Whether there are spikes at a height, somewhere between two places. */
export const hasSpikes = (
  grid: Grid,
  left: number,
  right: number,
  y: number,
): boolean => {
  const row = Math.floor(y / CELL)
  if (y - row * CELL < SPIKES_TOP) return false
  const first = Math.floor(left / CELL)
  const last = Math.floor(right / CELL)
  for (let column = first; column <= last; column += 1) {
    if (cellAt(grid, column, row) === "spikes") return true
  }
  return false
}
