import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { bowlOver } from "./fight"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** From its middle to each end, and how long the ends are that one stands on. */
export const PLANK_HALF = 5.5 * CELL
export const PLANK_END = 3.6 * CELL
/** What it lies on is so high, and an end goes so far up and down from there. */
export const TRUNK_HIGH = 1.7 * CELL
export const TILT = 1.1 * CELL
const PLANK_THICK = 0.4 * CELL
const TIP_STEPS = 11
/** Whoever comes down slower than this only steps onto it. */
const HARD = 3
const DAMAGE = 36
/** So fast it throws up what isn't heavier than a hero. */
const THROWS = 21
/** The high end is on this side at first. */
const RIGHT = 1

/** How far down each end is from the middle: `turn` is 0 with the right one up. */
export const sunkBy = (turn: number) => (1 - 2 * turn) * TILT

const ledges = (piece: Piece) => {
  const { homeX, homeY, turn } = piece
  const y = homeY - TRUNK_HIGH
  const left = homeX - PLANK_HALF
  const right = homeX + PLANK_HALF
  const [from, to] = [left + PLANK_END, right - PLANK_END]
  return [
    { left, right: from, y: y + sunkBy(turn) },
    { left: from, right: to, y },
    { left: to, right, y: y - sunkBy(turn) },
  ]
}

const highOf = ({ turn }: Piece) => (turn < 0.5 ? RIGHT : 0)

const ends = (piece: Piece): Box[] => {
  const [left, , right] = ledges(piece)
  return [left, right].map((end) => ({
    left: end.left,
    right: end.right,
    top: end.y,
    bottom: end.y + PLANK_THICK,
  }))
}

const tip = (piece: Piece, run: Run) => {
  piece.met = []
  piece.spin = piece.turn < 0.5 ? 1 : 0
  setState(piece, "tips")
  tell(run, piece, "tips")
}

/**
 * An ironing board over a trunk. Its high end goes down under a blow, or whoever comes
 * down on it, and the other one throws up all that stands there.
 */
export const seesaw: FurnitureKind = {
  ledges,
  boxes: ends,
  asks: (piece) => (piece.state === "" ? [ends(piece)[highOf(piece)]] : []),
  struck(piece, run, _, which) {
    if (piece.state === "" && which === highOf(piece)) tip(piece, run)
  },
  landed(piece, run, speed, which) {
    if (piece.state !== "" || speed < HARD) return
    if (which === highOf(piece) * 2) tip(piece, run)
  },
  step(piece, run) {
    if (piece.state !== "tips") return
    const part = Math.min(1, piece.steps / TIP_STEPS)
    piece.turn = piece.spin === 1 ? part ** 2 : 1 - part ** 2
    const [left, , right] = ledges(piece)
    const [rises, sinks] = piece.spin === 1 ? [left, right] : [right, left]
    const isOver = { ...rises, top: rises.y - 1.4 * CELL, bottom: rises.y + 4 }
    const outward = piece.spin === 1 ? -1 : 1
    for (const foe of bowlOver(piece, run, isOver, DAMAGE, () => outward)) {
      foe.vy = Math.min(foe.vy, -THROWS)
      foe.isGrounded = false
    }
    const isUnder = { ...sinks, top: sinks.y + 4, bottom: sinks.y + CELL }
    bowlOver(piece, run, isUnder, DAMAGE, () => outward)
    if (part < 1) return
    setState(piece, "")
    tell(run, piece, "lands")
  },
}
