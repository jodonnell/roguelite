import { boxOfWay, fillWay, WAY_ROWS } from "./plug"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How many are left: one is as high as a cell, and flies off with each blow. */
export const boxesLeft = ({ hits }: Pick<Piece, "hits">) =>
  Math.max(0, WAY_ROWS - hits)

/** Hat boxes in the way, for whoever has never hit anything. */
export const hatStack: FurnitureKind = {
  step(piece, run) {
    if (piece.state !== "") return
    fillWay(piece, run, WAY_ROWS)
    setState(piece, "stands")
  },
  boxes: (piece) =>
    boxesLeft(piece) > 0 ? [boxOfWay(piece, boxesLeft(piece))] : [],
  struck(piece, run) {
    fillWay(piece, run, boxesLeft(piece))
    tell(run, piece, boxesLeft(piece) > 0 ? "knocks" : "breaks")
  },
}
