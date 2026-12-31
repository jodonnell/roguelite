import { CELL } from "@/src/sim/grid"
import { PLUNGE_SPEED } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

export const LID_WIDTH = 4 * CELL
export const LID_HEIGHT = 0.6 * CELL
const BLOWS = 3

const ledgeOf = (piece: Piece): Ledge =>
  piece.state === "broken"
    ? NOWHERE
    : {
        left: piece.x - LID_WIDTH / 2,
        right: piece.x + LID_WIDTH / 2,
        y: piece.y,
      }

const breakIt = (piece: Piece, run: Run) => {
  setState(piece, "broken")
  tell(run, piece, "breaks")
}

/** A lid of wax over a cell. It holds a hero, but no plunge, and few blows. */
export const waxLid: FurnitureKind = {
  ledges: (piece) => [ledgeOf(piece)],
  boxes: ({ x, y, state }) =>
    state === "broken"
      ? []
      : [
          {
            left: x - LID_WIDTH / 2,
            right: x + LID_WIDTH / 2,
            top: y,
            bottom: y + LID_HEIGHT,
          },
        ],
  struck(piece, run) {
    if (piece.hits >= BLOWS || run.hero.move === "plunge") breakIt(piece, run)
    else tell(run, piece, "cracks")
  },
  landed(piece, run, speed) {
    if (speed >= PLUNGE_SPEED && piece.state !== "broken") breakIt(piece, run)
  },
}
