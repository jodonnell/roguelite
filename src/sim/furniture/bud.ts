import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

export const BRANCH_LONG = 6 * CELL
const UNFOLD_STEPS = 42
/** It holds somebody once this much of it is there. */
const HOLDS_FROM = 0.4

/** Its branch goes to the middle of the room. */
export const wayOf = ({ homeX }: Piece, run: Run) =>
  homeX < (run.rooms[run.at].grid[0].length * CELL) / 2 ? 1 : -1

/** How much of the branch is there, from 0 to 1. */
export const unfolded = ({ state, steps }: Piece) =>
  state === "open" ? 1 : state === "" ? 0 : Math.min(1, steps / UNFOLD_STEPS)

/** A bud of the great rose. A blow opens it, and a branch grows across the thorns. */
export const bud: FurnitureKind = {
  ledges(piece, run) {
    const part = unfolded(piece)
    if (part < HOLDS_FROM) return [NOWHERE]
    const { x, y } = piece
    const end = x + wayOf(piece, run) * part * BRANCH_LONG
    return [{ left: Math.min(x, end), right: Math.max(x, end), y }]
  },
  boxes: ({ state, x, y }) =>
    state === ""
      ? [{ left: x - 42, right: x + 42, top: y - 70, bottom: y + 20 }]
      : [],
  struck(piece, run) {
    setState(piece, "unfolds")
    tell(run, piece, "unfolds")
  },
  step(piece) {
    if (piece.state === "unfolds" && piece.steps >= UNFOLD_STEPS) {
      setState(piece, "open")
    }
  },
}
