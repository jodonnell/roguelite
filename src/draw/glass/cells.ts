import {
  CELL,
  type Cell,
  type Grid,
  isSlope,
  roofIn,
  SLOPES,
} from "@/src/sim/grid"

/** From one column up to, not including, another. */
export type Stretch = Readonly<{ from: number; to: number; row: number }>

/** The line across a cell between stone and air, down from its top. */
export const lineIn = (cell: Cell | undefined) => {
  if (!cell) return null
  const roof = roofIn(cell)
  if (roof) return { left: roof[0], right: roof[1], isRoof: true }
  if (!isSlope(cell)) return null
  const [left, right] = SLOPES[cell]
  return { left, right, isRoof: false }
}
export const isSlant = (cell: Cell | undefined) => lineIn(cell) !== null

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
  /** Of stone, if only in a part of it. */
  const isStone = (column: number, row: number) =>
    isSolid(column, row) || isSlant(at(column, row))
  /** Where the stone of a cell begins, as seen from the air beside it. */
  const edgeAt = (x: number, row: number, isBelow: boolean) => {
    const column = Math.floor(x / CELL)
    const line = lineIn(at(column, row))
    if (!line) return (isBelow ? row : row + 1) * CELL
    const part = x / CELL - column
    return row * CELL + line.left + (line.right - line.left) * part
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
    isStone,
    edgeAt,
    stretches,
    rows,
    columns,
    width: columns * CELL,
    height: rows * CELL,
  }
}
export type Cells = ReturnType<typeof createCells>
