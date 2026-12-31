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
export type Cell =
  "empty" | "solid" | "platform" | "leaf" | "spikes" | Slope | Roof

/** Ground that rises or falls to the right: by a whole cell, or by half of one. */
export type Slope = "up" | "upLow" | "upHigh" | "down" | "downHigh" | "downLow"

const HALF = CELL / 2
/** How far the ground is under the top of a slope's cell, at its left and right. */
export const SLOPES: Readonly<Record<Slope, readonly [number, number]>> = {
  up: [CELL, 0],
  upLow: [CELL, HALF],
  upHigh: [HALF, 0],
  down: [0, CELL],
  downHigh: [0, HALF],
  downLow: [HALF, CELL],
}
export const isSlope = (cell: Cell): cell is Slope =>
  // Nearly all are one of these, and this is asked all the time.
  cell !== "empty" && cell !== "solid" && cell in SLOPES

/** The same as a slope, but the stone is over its line: a ceiling that slants. */
export type Roof = `roof ${Slope}`
const roofs = new Map<Cell, readonly [number, number]>(
  Object.entries(SLOPES).map(([slope, line]) => [
    `roof ${slope as Slope}`,
    line,
  ]),
)
/** How far a roof comes down into its cell, at its left and right. */
export const roofIn = (cell: Cell) =>
  cell === "empty" || cell === "solid" ? undefined : roofs.get(cell)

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

type Slants = Readonly<{ slopes: boolean; roofs: boolean }>
const known = new WeakMap<Grid, Slants>()
/** Whether a room has any of these. Other cells come and go, but they stay. */
export const slantsIn = (grid: Grid): Slants => {
  const found = known.get(grid)
  if (found) return found
  const has = (isIt: (cell: Cell) => boolean) =>
    grid.some((cells) => cells.some(isIt))
  const slants = {
    slopes: has(isSlope),
    roofs: has((cell) => !!roofIn(cell)),
  }
  known.set(grid, slants)
  return slants
}

/** How high the line of a slope or a roof is at a place, if that is in its cell. */
export const slantAt = (grid: Grid, x: number, y: number): number | null => {
  const [column, row] = [Math.floor(x / CELL), Math.floor(y / CELL)]
  const cell = cellAt(grid, column, row)
  const line = roofIn(cell) ?? (isSlope(cell) ? SLOPES[cell] : null)
  if (!line) return null
  return row * CELL + line[0] + (line[1] - line[0]) * (x / CELL - column)
}

/** Whether a point is in stone. */
export const isStoneAt = (grid: Grid, x: number, y: number): boolean => {
  const cell = cellAt(grid, Math.floor(x / CELL), Math.floor(y / CELL))
  const at = slantAt(grid, x, y)
  if (at === null) return cell === "solid"
  return isSlope(cell) ? y >= at : y < at
}

/** How high the stone is over a place. */
export const ceilingAbove = (grid: Grid, x: number, y: number): number => {
  const column = Math.floor(x / CELL)
  for (let row = Math.floor(y / CELL); row >= 0; row -= 1) {
    const cell = cellAt(grid, column, row)
    const roof = roofIn(cell)
    if (roof)
      return row * CELL + roof[0] + (roof[1] - roof[0]) * (x / CELL - column)
    if (cell === "solid" || isSlope(cell)) return (row + 1) * CELL
  }
  return 0
}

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
