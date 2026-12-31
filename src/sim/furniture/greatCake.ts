import { spillCake } from "@/src/sim/loot"
import { boxAround } from "@/src/sim/secrets/secret"
import { CAKE, wear } from "./greatThings"
import { type FurnitureKind, tell } from "./piece"

/** It is gone after so many blows. */
const SLICES = 3

export const greatCake: FurnitureKind = {
  boxes: (piece) =>
    piece.state === "gone"
      ? []
      : [boxAround(piece, CAKE.width / 2, CAKE.height)],
  struck(piece, run) {
    const at = wear(piece, SLICES, CAKE.height)
    if (!at) return
    tell(run, piece, "gives", at)
    spillCake(run, at.x, at.y)
  },
}
