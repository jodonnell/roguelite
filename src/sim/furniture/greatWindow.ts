import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, setState, tell } from "./piece"

/** So near to its middle, one stands before it. It stops a little farther away. */
const NEAR = 4 * CELL
const FAR = 6 * CELL

/**
 * The window that the family left by, with all the panes that were found so far. It
 * hums when one of the family stands before it.
 */
export const greatWindow: FurnitureKind = {
  step(piece, run) {
    const away = Math.abs(run.hero.x - piece.x)
    if (piece.state === "" && away < NEAR) {
      setState(piece, "hums")
      tell(run, piece, "hums")
    } else if (piece.state === "hums" && away > FAR) setState(piece, "")
  },
}
