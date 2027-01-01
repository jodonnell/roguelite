import type { Box } from "@/src/sim/body"
import { type FurnitureKind, KEEPS_QUIET, type Piece, tell } from "./piece"

/** It hangs from a crook: where its middle is over the floor, and how large it is. */
export const PURSE_BELL = { high: 84, width: 76, height: 92 }

const BLOW_SPIN = 0.05
const STIFFNESS = 0.02
const DAMPING = 0.96

const boxOfBell = ({ x, y }: Piece): Box => ({
  left: x - PURSE_BELL.width / 2,
  right: x + PURSE_BELL.width / 2,
  top: y - PURSE_BELL.high - PURSE_BELL.height / 2,
  bottom: y - PURSE_BELL.high + PURSE_BELL.height / 2,
})

/**
 * The bell of the hunter, in the shape of a purse. A blow only makes it clink: how it is
 * rung is in `hunter/bell.ts`.
 */
export const purseBell: FurnitureKind = {
  boxes: (piece) => [boxOfBell(piece)],
  asks: KEEPS_QUIET,
  struck(piece, run, direction) {
    piece.spin = -direction * BLOW_SPIN
    tell(run, piece, "clinks")
  },
  step(piece) {
    piece.spin = (piece.spin - piece.turn * STIFFNESS) * DAMPING
    piece.turn += piece.spin
  },
}
