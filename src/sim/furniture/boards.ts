import { CELL } from "@/src/sim/grid"
import type { Room, Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** The cells it is laid in: those under its marks. They are stone in the picture. */
const boardCells = ({ homeX, homeY, length }: Piece) => ({
  row: Math.round(homeY / CELL),
  from: Math.round(homeX / CELL - length / 2),
  to: Math.round(homeX / CELL + length / 2),
})

/** The boards at a place that still hold. */
export const boardsAt = ({ pieces }: Room, x: number, y: number) =>
  pieces.find((piece) => {
    if (piece.kind !== "boards" || piece.state !== "") return false
    const { row, from, to } = boardCells(piece)
    const column = Math.floor(x / CELL)
    return row === Math.floor(y / CELL) && column >= from && column < to
  })

export const breakBoards = (run: Run, piece: Piece) => {
  const { row, from, to } = boardCells(piece)
  run.rooms[run.at].grid[row].fill("empty", from, to)
  setState(piece, "broken")
  tell(run, piece, "breaks")
}

/**
 * A floor with nothing under it. It holds any hero, as stone does, but what is really
 * heavy goes through it, and then it is a hole. The heavy things break it themselves.
 */
export const boards: FurnitureKind = { stones: (piece) => [boardCells(piece)] }
