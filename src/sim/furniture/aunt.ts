import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** From the place under her face to the sole of her foot, and to her pearls. */
export const SOLE = { x: -68 * CELL, y: -2.6 * CELL } as const
export const PEARLS = { x: -1.5 * CELL, y: -5 * CELL } as const
const LAUGH_STEPS = 190
/** She shakes a few times, and foes go up with each. */
const SHAKES = [16, 70, 124] as const
const TOSS = 15
const STUN_STEPS = 60
const GOLD = 30

const boxes = ({ x, y }: Piece): readonly Box[] => [
  {
    left: x + SOLE.x - 1.3 * CELL,
    right: x + SOLE.x + 0.6 * CELL,
    top: y + SOLE.y - 2 * CELL,
    bottom: y + SOLE.y + 2 * CELL,
  },
]

/** A statue that lies down, with a ticklish sole. */
export const aunt: FurnitureKind = {
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    setState(piece, "laughs")
    tell(run, piece, "laughs")
  },
  step(piece, run) {
    if (piece.state !== "laughs") return
    if (SHAKES.some((step) => step === piece.steps)) {
      tell(run, piece, "shakes", run.hero)
      for (const foe of run.rooms[run.at].foes) {
        foe.vy = -TOSS
        foe.stunSteps = Math.max(foe.stunSteps, STUN_STEPS)
      }
    }
    // `spin` tells whether the string of her pearls has broken.
    if (piece.steps === SHAKES[1] && piece.spin === 0) {
      piece.spin = 1
      const { x, y } = piece
      const at = { x: x + PEARLS.x, y: y + PEARLS.y }
      tell(run, piece, "pearls", at)
      spillGold(run, GOLD, at.x, at.y)
    }
    if (piece.steps >= LAUGH_STEPS) setState(piece, "")
  },
}
