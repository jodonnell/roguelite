import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, isOn, type Piece, setState, tell } from "./piece"

/** How far it goes up from the floor, with which it is level. */
export const LIFT_RISE = 23 * CELL
const SPEED = 6
const PULL = 0.12
const SINKS_BY = 5
/** Whoever goes faster than this only wants to pass. */
const STILL = 0.5
/** It waits for so long for one who has only hopped. */
const WAIT_STEPS = 70

const ledgeOf = ({ x, y, length }: Piece) => ({
  left: x - (length * CELL) / 2,
  right: x + (length * CELL) / 2,
  y,
})

/** A tray for books on a rope, with a weight that is heavier than any hero. */
export const bookLift: FurnitureKind = {
  ledges: (piece) => [ledgeOf(piece)],
  /** It is to be stood on. */
  asks: (piece): Box[] => {
    const { left, right, y } = ledgeOf(piece)
    return piece.state === ""
      ? [{ left, right, top: y, bottom: y + CELL / 4 }]
      : []
  },
  step(piece, run) {
    if (piece.state === "" && Math.abs(run.hero.vx) > STILL) return
    const top = piece.homeY - LIFT_RISE
    if (isOn(run, ledgeOf(piece))) {
      // From here on it counts how long nobody has been on it.
      piece.steps = 0
      if (piece.state === "up") return
      if (piece.state !== "rises") {
        setState(piece, "rises")
        tell(run, piece, "rises")
      }
      piece.vy = Math.min(SPEED, piece.vy + PULL)
      piece.y = Math.max(top, piece.y - piece.vy)
      if (piece.y > top) return
      setState(piece, "up")
      tell(run, piece, "stops")
      return
    }
    piece.vy = 0
    if (piece.state === "" || piece.steps < WAIT_STEPS) return
    if (piece.state !== "sinks") setState(piece, "sinks")
    // `steps` begins at 0 again, but it has waited already.
    piece.steps = WAIT_STEPS
    piece.y = Math.min(piece.homeY, piece.y + SINKS_BY)
    if (piece.y === piece.homeY) setState(piece, "")
  },
}
