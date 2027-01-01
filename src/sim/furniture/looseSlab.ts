import { goIn } from "@/src/sim/hidden/goIn"
import { isPeaceful } from "@/src/sim/secrets/secret"
import {
  type FurnitureKind,
  type Ledge,
  type Piece,
  setState,
  tell,
} from "./piece"

/** It sticks out of the floor by a little, and by less each time. */
export const SLAB = { width: 200, height: 18 }
const LANDINGS = 3
const FAST = 8

const topOf = ({ x, y, hits }: Piece): Ledge => ({
  left: x - SLAB.width / 2,
  right: x + SLAB.width / 2,
  y: y - SLAB.height + Math.min(hits, 2) * 6,
})

/** A slab with nothing under it. It gives way to whoever jumps on it often enough. */
export const looseSlab: FurnitureKind = {
  ledges: (piece) => [topOf(piece)],
  landed(piece, run, speed) {
    if (speed < FAST) return
    // One that has given way once does so at once.
    const isPlunge = run.hero.move === "plunge" || piece.state === "loose"
    piece.trembles = 26
    // In a fight one lands where one has to.
    if (!isPeaceful(run)) {
      tell(run, piece, "wobbles")
      return
    }
    piece.hits += 1
    const isDone = isPlunge || piece.hits >= LANDINGS
    if (!isDone) {
      tell(run, piece, "wobbles")
      return
    }
    setState(piece, "loose")
    goIn(piece, run)
  },
}
