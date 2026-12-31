import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, isOn, type Piece, setState, tell } from "./piece"

export const HAND_WIDTH = 3.4 * CELL
/** From his knee to his visor. */
export const HAND_RISES = 8 * CELL
/** Somebody has to stand on it for so long before it stirs. */
const STIRS_AFTER = 16
const LIFT_STEPS = 110
/** It waits a little before it comes down, for whoever jumped. */
const WAITS_STEPS = 50

const ease = (part: number) => part * part * (3 - 2 * part)

const ledgeOf = ({ x, y }: Piece) => ({
  left: x - HAND_WIDTH / 2,
  right: x + HAND_WIDTH / 2,
  y,
})

/** The palm of a suit of armor that nobody is in. It lifts whoever stands on it. */
export const knightHand: FurnitureKind = {
  ledges: (piece) => [ledgeOf(piece)],
  step(piece, run) {
    const isHeld = isOn(run, ledgeOf(piece))
    const riseTo = (part: number) => {
      piece.y = piece.homeY - HAND_RISES * ease(part)
    }
    switch (piece.state) {
      case "":
        if (!isHeld) piece.steps = 0
        if (piece.steps < STIRS_AFTER) break
        setState(piece, "lifts")
        tell(run, piece, "creaks")
        break
      case "lifts":
        riseTo(Math.min(1, piece.steps / LIFT_STEPS))
        if (piece.steps < LIFT_STEPS) break
        setState(piece, "holds")
        tell(run, piece, "stops")
        break
      case "holds":
        if (isHeld) piece.steps = 0
        if (piece.steps < WAITS_STEPS) break
        setState(piece, "sinks")
        tell(run, piece, "creaks")
        break
      case "sinks":
        riseTo(1 - Math.min(1, piece.steps / LIFT_STEPS))
        if (piece.steps >= LIFT_STEPS) setState(piece, "")
        break
    }
  },
}
