import { goIn } from "@/src/sim/hidden/goIn"
import { DOOR } from "./greatThings"
import { type FurnitureKind, tell } from "./piece"

/** For so many steps up has to be held. */
const OPENS_STEPS = 30

/** A door that stands in the middle of a room, without a wall. `turn` is how far it is open. */
export const greatDoor: FurnitureKind = {
  step(piece, run) {
    const { hero, hidden } = run
    const isAsked =
      hero.held.up &&
      hero.isGrounded &&
      hero.move === "free" &&
      Math.abs(hero.x - piece.x) < DOOR.width / 2 &&
      Math.abs(hero.y - piece.y) < 2
    const by = isAsked ? 1 / OPENS_STEPS : -1 / OPENS_STEPS
    if (isAsked && piece.turn === 0) tell(run, piece, "opens")
    piece.turn = Math.max(0, Math.min(1, piece.turn + by))
    if (piece.turn < 1 || hidden.going) return
    goIn(piece, run)
    if (!hidden.going || !hidden.lore || hidden.lore.hasSmallDoor) return
    hidden.lore.hasSmallDoor = true
    tell(run, piece, "solved")
  },
}
