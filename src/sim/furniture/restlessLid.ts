import { CELL } from "@/src/sim/grid"
import { spillCake, spillGold } from "@/src/sim/loot"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

export const BASKET = { width: 124, height: 78 }
const LANDINGS = 2
/** How fast it throws one up when it has had enough. */
const THROWS = 19
/** In less than this nobody has come down on it a second time. */
const ONE_LANDING = 12
const GOLD = 18

/** A basket whose lid doesn't keep still. `spin` is how often somebody has come down on it. */
export const restlessLid: FurnitureKind = {
  ledges: ({ x, y }) => [
    {
      left: x - BASKET.width / 2,
      right: x + BASKET.width / 2,
      y: y - BASKET.height,
    },
  ],
  landed(piece, run) {
    const at = { x: piece.x, y: piece.y - BASKET.height }
    if (piece.state === "open") return
    if (!isPeaceful(run)) return
    if (piece.spin > 0 && piece.steps < ONE_LANDING) return
    piece.spin += 1
    if (piece.spin < LANDINGS) {
      setState(piece, "shut")
      tell(run, piece, "grumbles", at)
      return
    }
    setState(piece, "open")
    const { hero } = run
    Object.assign(hero, { vy: -THROWS, isGrounded: false, isJumping: false })
    spillGold(run, GOLD, at.x, at.y)
    spillCake(run, at.x, at.y - CELL / 2)
    tell(run, piece, "found", at)
  },
}
