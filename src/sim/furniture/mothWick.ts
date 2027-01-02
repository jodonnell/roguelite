import { giveWards } from "@/src/sim/folk/boons"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

/** How large the candle is, and how high the moth sits. */
export const CANDLE = { width: 56, height: 92, wick: 104 }

/** A candle that has gone out, and a moth that waits for it to burn again. */
export const mothWick: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === ""
      ? [boxAround(piece, CANDLE.width / 2, CANDLE.height)]
      : [],
  struck(piece, run) {
    const at = { x: piece.x, y: piece.y - CANDLE.wick }
    // What hit it in a fight wasn't meant for it.
    if (!isPeaceful(run)) {
      tell(run, piece, "sways", at)
      return
    }
    setState(piece, "lit")
    giveWards(run, 1)
    tell(run, piece, "found", at)
  },
}
