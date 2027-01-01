import { goIn } from "@/src/sim/hidden/goIn"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** The clock, and how high over its foot the middle of its face is. */
export const STOPPED = { width: 120, height: 300, face: 222 }
/** It has one hour more than others, and has stopped three before that. */
export const HOURS = 13
const STOPPED_AT = 10

/** The hour that it shows. */
export const hourOf = ({ state, hits }: Piece) =>
  state === "over" ? 0 : Math.min(HOURS, STOPPED_AT + hits)

/** A clock that has stopped. Each blow moves it on by an hour, and it has thirteen. */
export const stoppedClock: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxAround(piece, STOPPED.width / 2, STOPPED.height)],
  struck(piece, run) {
    const face = { x: piece.x, y: piece.y - STOPPED.face }
    // Only what was meant for it moves it on.
    if (piece.state !== "over" && !isPeaceful(run)) piece.hits -= 1
    if (piece.state === "over" || !isPeaceful(run)) {
      tell(run, piece, "rattles", face)
      return
    }
    if (hourOf(piece) < HOURS) {
      tell(run, piece, "ticks", face)
      return
    }
    // There is one such hour, and no other.
    setState(piece, "over")
    tell(run, piece, "strikes", face)
    goIn(piece, run)
  },
}
