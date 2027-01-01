import type { Box } from "@/src/sim/body"
import { isHiddenIn, smokeOut } from "@/src/sim/foes/bridegoneFalls"
import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const FLUE = { half: 0.95 * CELL, high: 0.95 * CELL }

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - FLUE.half,
    right: homeX + FLUE.half,
    top: homeY - FLUE.high,
    bottom: homeY,
  },
]

/**
 * A chimney on the roofs of the Bridegone, who climbs into one and out of another. The
 * one that he is about to come out of coughs: whoever strikes it then smokes him out.
 */
export const flue: FurnitureKind = {
  boxes,
  asks: (piece) => (piece.state === "coughs" ? boxes(piece) : []),
  struck(piece, run) {
    if (isHiddenIn(run, piece)) smokeOut(run, piece)
  },
  step(piece, run) {
    const state = isHiddenIn(run, piece) ? "coughs" : ""
    if (piece.state === state) return
    setState(piece, state)
    if (state) tell(run, piece, state)
  },
}
