import { CELL } from "@/src/sim/grid"
import { secretOf, solve } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

export const SHELF_WIDE = 3 * CELL

/** A shelf that nobody sees, but for the moths that sit on it. */
export const mothShelf: FurnitureKind = {
  ledges: ({ x, y }) => [
    { left: x - SHELF_WIDE / 2, right: x + SHELF_WIDE / 2, y },
  ],
  landed(piece, run) {
    if (piece.state !== "") return
    setState(piece, "lit")
    tell(run, piece, "flutters")
    const laid = secretOf(run, piece)
    if (laid) solve(run, laid)
  },
}
