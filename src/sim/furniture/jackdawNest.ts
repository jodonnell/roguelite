import { spillGold } from "@/src/sim/loot"
import { boxAround } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

export const NEST = { width: 104, height: 46 }
/** About as much as a chest has in it. */
const GOLD = 30

/** Where a jackdaw keeps what shines. It builds where nobody gets by walking. */
export const jackdawNest: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "" ? [boxAround(piece, NEST.width / 2, NEST.height)] : [],
  struck(piece, run) {
    setState(piece, "empty")
    const at = { x: piece.x, y: piece.y - NEST.height }
    tell(run, piece, "caws", at)
    spillGold(run, GOLD, at.x, at.y)
  },
}
