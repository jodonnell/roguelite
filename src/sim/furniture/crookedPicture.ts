import type { Box } from "@/src/sim/body"
import { goIn } from "@/src/sim/hidden/goIn"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** The picture, and how far over the floor its lower edge is. */
export const CROOKED = { width: 176, height: 206, foot: 92 }
/** The hole that it hides. */
export const HOLE = { width: 116, height: 150 }

const middleOf = ({ x, y }: Piece) => ({
  x,
  y: y - CROOKED.foot - CROOKED.height / 2,
})

const boxOf = (piece: Piece, { width, height }: typeof HOLE): Box => {
  const { x, y } = middleOf(piece)
  return {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
  }
}

/** Whether the hero is in the hole with more than an elbow. */
const isInHole = (piece: Piece, { hero }: Run) => {
  const { left, right, top, bottom } = boxOf(piece, HOLE)
  const middle = hero.y - hero.height / 2
  const isLevel = hero.x > left && hero.x < right
  return !hero.isGrounded && isLevel && middle > top && middle < bottom
}

/**
 * A picture that hangs crooked, as there is a hole behind it. A blow has it swing aside,
 * and then one can jump in.
 */
export const crookedPicture: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxOf(piece, CROOKED)],
  struck(piece, run) {
    // What hits it in a fight has it swing, and it hangs as before.
    const isFirst = piece.state === "" && isPeaceful(run)
    if (isFirst) setState(piece, "aside")
    tell(run, piece, isFirst ? "slips" : "swings", middleOf(piece))
  },
  step(piece, run) {
    if (piece.state === "aside" && isInHole(piece, run)) goIn(piece, run)
  },
}
