/** A room is a grid of square cells, this many pixels wide. */
export const CELL = 60
/** Every room is one screen. */
export const ROOM_COLUMNS = 32
export const ROOM_ROWS = 18

/** A platform holds what comes from above, and lets the rest through. */
export type Cell = "empty" | "solid" | "platform" | "spikes"

/** The cells of a room, row by row from the top. */
export type Grid = readonly (readonly Cell[])[]

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value))

/** Beyond its edge a room goes on as it is at the edge: a doorway stays open. */
export const cellAt = (grid: Grid, column: number, row: number): Cell => {
  const cells = grid[clamp(row, grid.length - 1)]
  return cells[clamp(column, cells.length - 1)]
}
