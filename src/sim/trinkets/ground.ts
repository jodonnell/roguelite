import { CELL, cellAt, isThin, ROOM_ROWS } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"

/** The height of the floor under a place, or null over a pit without any. */
export const floorUnder = (
  run: Run,
  { x, y }: Readonly<{ x: number; y: number }>,
): number | null => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(x / CELL)
  for (let row = Math.ceil((y - 1) / CELL); row < ROOM_ROWS; row += 1) {
    const cell = cellAt(grid, column, row)
    if (cell === "spikes") return null
    if (cell === "solid" || isThin(cell)) return row * CELL
  }
  return null
}
