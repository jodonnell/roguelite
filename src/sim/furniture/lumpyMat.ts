import { kneelsBy } from "@/src/sim/hidden/gestures"
import { spillCake } from "@/src/sim/loot"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

export const MAT = { width: 132, height: 26 }
/** The lump is so far from the middle of it, to the side of `vx`. */
export const LUMP_ASIDE = 30
/** For so long one has to kneel. `spin` is how long it was by now. */
export const LIFTS_STEPS = 24

/** A doormat with somebody's cake under it. A blow only has the cake move over. */
export const lumpyMat: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "" ? [boxAround(piece, MAT.width / 2, MAT.height)] : [],
  struck(piece, run) {
    piece.vx = piece.vx > 0 ? -1 : 1
    tell(run, piece, "scurries")
  },
  step(piece, run) {
    if (piece.state !== "") return
    const isAsked = isPeaceful(run) && kneelsBy(run, piece, MAT.width / 2)
    piece.spin = isAsked ? piece.spin + 1 : 0
    if (piece.spin < LIFTS_STEPS) return
    setState(piece, "lifted")
    spillCake(run, piece.x, piece.y - MAT.height)
    tell(run, piece, "found", { x: piece.x, y: piece.y - 40 })
  },
}
