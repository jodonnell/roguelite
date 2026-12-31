import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, setState, tell } from "./piece"

export const VISOR_WIDTH = 7 * CELL
export const VISOR_HEIGHT = 3 * CELL

/** For so long it can't be struck again, or a second blade would shut it at once. */
export const CLANKS_STEPS = 40

/** The visor of a helmet as big as a room. A blow throws it open, or shut. */
export const visor: FurnitureKind = {
  boxes: ({ x, y }) => [
    {
      left: x - VISOR_WIDTH / 2,
      right: x + VISOR_WIDTH / 2,
      top: y - VISOR_HEIGHT,
      bottom: y,
    },
  ],
  struck(piece, run) {
    if (piece.state !== "" && piece.steps < CLANKS_STEPS) return
    setState(piece, piece.state === "open" ? "shut" : "open")
    tell(run, piece, "clanks")
  },
}
