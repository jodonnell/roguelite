import { goIn } from "@/src/sim/hidden/goIn"
import { asksIn } from "@/src/sim/hidden/gestures"
import { DOOR } from "./greatThings"
import { type FurnitureKind, tell, turnBy } from "./piece"

/** For so many steps up has to be held. */
const OPENS_STEPS = 30

/** A door that stands in the middle of a room, without a wall. `turn` is how far it is open. */
export const greatDoor: FurnitureKind = {
  step(piece, run) {
    const { hidden } = run
    const isAsked = asksIn(run, piece, DOOR)
    const by = isAsked ? 1 / OPENS_STEPS : -1 / OPENS_STEPS
    if (isAsked && piece.turn === 0) tell(run, piece, "opens")
    turnBy(piece, by)
    if (piece.turn < 1 || hidden.going) return
    goIn(piece, run)
    if (!hidden.going || !hidden.lore || hidden.lore.hasSmallDoor) return
    hidden.lore.hasSmallDoor = true
    tell(run, piece, "solved")
  },
}
