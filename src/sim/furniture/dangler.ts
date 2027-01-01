import { sinOf } from "@/src/sim/angles"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { type FurnitureKind, type Piece, tell } from "./piece"

/** How long it hangs down, and how far it goes to each side. */
export const DANGLER = { long: 1.9 * CELL, half: 0.6 * CELL }
const PUSH = 0.09
const MOST_SPEED = 0.16
/** It never goes over its nail. */
const MOST = 1.25
const PULL = 0.018
const DAMPING = 0.985
/** Somebody hid a little in it. */
const GOLD = 3

const boxOfDangler = ({ homeX, homeY, turn }: Piece) => {
  const x = homeX - sinOf(turn) * DANGLER.long * 0.7
  const top = homeY - CELL
  return {
    left: x - DANGLER.half,
    right: x + DANGLER.half,
    top,
    bottom: top + DANGLER.long,
  }
}

/**
 * Something that hangs from a nail, from the top of its mark on. It does nothing at all
 * but swing and ring. Each room that has one has its own: they are all this, with
 * another name.
 */
export const dangler: FurnitureKind = {
  boxes: (piece) => [boxOfDangler(piece)],
  asks: (piece) => (piece.state === "" ? [boxOfDangler(piece)] : []),
  struck(piece, run, direction) {
    piece.spin = -direction * PUSH
    tell(run, piece, "rings")
    if (piece.state !== "") return
    piece.state = "empty"
    spillGold(run, GOLD, piece.x, piece.y + CELL / 2)
  },
  step(piece, { hero }) {
    const isBrushed = overlaps(boxOf(hero), boxOfDangler(piece))
    const brush = isBrushed && Math.abs(piece.turn) < 0.3 ? hero.vx * 0.0006 : 0
    const spin = (piece.spin - brush - piece.turn * PULL) * DAMPING
    piece.spin = Math.max(-MOST_SPEED, Math.min(MOST_SPEED, spin))
    piece.turn = Math.max(-MOST, Math.min(MOST, piece.turn + piece.spin))
    if (Math.abs(piece.turn) === MOST) piece.spin = 0
  },
}
