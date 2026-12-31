import { CELL, type Cell, type Grid } from "@/src/sim/grid"

/** From one column up to, not including, another. */
export type Stretch = Readonly<{ from: number; to: number; row: number }>

/** Reads the cells of a room of any size. Outside of it its walls go on. */
export const createCells = (grid: Grid) => {
  const rows = grid.length
  const columns = grid[0].length
  const at = (column: number, row: number): Cell | undefined =>
    grid[row]?.[column]
  const isSolid = (column: number, row: number) => {
    const cell = at(column, row)
    return cell === undefined || cell === "solid"
  }
  const stretches = (has: (column: number, row: number) => boolean) => {
    const found: Stretch[] = []
    for (let row = 0; row < rows; row += 1) {
      let from = -1
      for (let column = 0; column <= columns; column += 1) {
        const isIn = column < columns && has(column, row)
        if (isIn && from < 0) from = column
        if (isIn || from < 0) continue
        found.push({ from, to: column, row })
        from = -1
      }
    }
    return found
  }
  return {
    at,
    isSolid,
    stretches,
    rows,
    columns,
    width: columns * CELL,
    height: rows * CELL,
  }
}
export type Cells = ReturnType<typeof createCells>
