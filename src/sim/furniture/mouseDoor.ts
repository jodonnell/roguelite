import { kneelsBy } from "@/src/sim/hidden/gestures"
import { goIn } from "@/src/sim/hidden/goIn"
import { type FurnitureKind, tell } from "./piece"

const WITHIN = 70
const SHRINKS_STEPS = 64

/**
 * A mouse hole with the light on. Who kneels before it finds that it is larger than it
 * looked. `turn` is how much larger, from 0 to 1.
 */
export const mouseDoor: FurnitureKind = {
  step(piece, run) {
    const isAsked = kneelsBy(run, piece, WITHIN)
    if (isAsked && piece.turn === 0) tell(run, piece, "grows")
    const by = isAsked ? 1 : -2
    piece.turn = Math.max(0, Math.min(1, piece.turn + by / SHRINKS_STEPS))
    if (piece.turn >= 1) goIn(piece, run)
  },
}
