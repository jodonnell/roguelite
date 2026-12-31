import { almanacFor } from "@/src/sim/almanac"
import { putBundle } from "@/src/sim/finds/offers"
import { spillGold } from "@/src/sim/loot"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

/** How high its middle is over the floor. */
export const CLOCK_HIGH = 214
/** How high its roof is. */
export const CLOCK_TOP = CLOCK_HIGH + 82
/** So often somebody has to come in before it strikes. */
export const VISITS = 3
/** First one is in the room, and then one is counted. */
const COUNTS_AFTER = 40
const GOLD = 36

/**
 * A clock that counts guests. `length` is how many it had, and `vy` the step in which it
 * was last in sight: if that wasn't the last one, somebody has just come in.
 */
export const guestClock: FurnitureKind = {
  step(piece, run) {
    const isNew = run.step !== piece.vy + 1
    piece.vy = run.step
    if (piece.state === "strikes") return
    if (isNew) setState(piece, "")
    if (piece.state !== "" || !isPeaceful(run)) {
      if (piece.state === "") piece.steps = 0
      return
    }
    if (piece.steps < COUNTS_AFTER) return
    piece.length += 1
    const at = { x: piece.x, y: piece.y - CLOCK_HIGH }
    if (piece.length < VISITS) {
      setState(piece, "counted")
      tell(run, piece, "ticks", at)
      return
    }
    setState(piece, "strikes")
    tell(run, piece, "strikes", at)
    if (almanacFor(run.gone).has("custom", "finds")) putBundle(run, at.x, at.y)
    else spillGold(run, GOLD, at.x, at.y)
    answerOddment(run, piece, at)
  },
}
