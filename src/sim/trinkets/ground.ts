import { CELL, cellAt, isSlope, isThin, slantAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"

/** The height of the floor under a place, or null over a pit without any. */
export const floorUnder = (
  run: Run,
  { x, y }: Readonly<{ x: number; y: number }>,
): number | null => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(x / CELL)
  for (let row = Math.floor(y / CELL); row < grid.length; row += 1) {
    const slope = slantAt(grid, x, row * CELL)
    const cell = cellAt(grid, column, row)
    if (slope !== null && isSlope(cell)) return slope
    if (row * CELL < y - 1) continue
    if (cell === "spikes") return null
    if (cell === "solid" || isThin(cell)) return row * CELL
  }
  return null
}
