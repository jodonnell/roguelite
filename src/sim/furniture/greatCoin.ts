import { spillGold } from "@/src/sim/loot"
import { boxAround } from "@/src/sim/secrets/secret"
import { COIN, wear } from "./greatThings"
import { type FurnitureKind, tell } from "./piece"

/** How many blows it takes, and what each brings. */
const BLOWS = 5
const GOLD = 11

export const greatCoin: FurnitureKind = {
  boxes: (piece) =>
    piece.state === "gone"
      ? []
      : [boxAround(piece, COIN.width / 2, COIN.height)],
  struck(piece, run) {
    const at = wear(piece, BLOWS, COIN.height)
    if (!at) return
    tell(run, piece, "gives", at)
    spillGold(run, GOLD, at.x, at.y)
  },
}
