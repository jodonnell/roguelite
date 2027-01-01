import { cosOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { smooth } from "@/src/sim/between"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How high its seats are, and on which side of it: they turn together. */
export const SEATS = [
  { high: 180, side: 1 },
  { high: 360, side: -1 },
  { high: 540, side: 1 },
] as const
/** How far out they are, and how wide to each side. */
export const REACH = 190
export const SEAT_HALF = 78
const POLE_HALF = 18
const TURN_STEPS = 62

/** It stands between two cells, as rooms have no middle one. */
export const axisOf = ({ x }: Piece) => x + CELL / 2

/** How far to its right a seat is now, from 1 to -1. */
export const outOf = ({ turn }: Piece, side: number) => cosOf(turn) * side

const boxes = (piece: Piece): readonly Box[] => [
  {
    left: axisOf(piece) - POLE_HALF,
    right: axisOf(piece) + POLE_HALF,
    top: piece.y - SEATS[2].high - 160,
    bottom: piece.y,
  },
]

/**
 * The ladder of a dovecote: a pole in its middle that turns, with a seat on each arm.
 * A blow sends all of them round to the other side, and whoever sits there too.
 */
export const turnpole: FurnitureKind = {
  ledges: (piece) =>
    SEATS.map(({ high, side }) => {
      const x = axisOf(piece) + outOf(piece, side) * REACH
      return { left: x - SEAT_HALF, right: x + SEAT_HALF, y: piece.y - high }
    }),
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    setState(piece, "turns")
    tell(run, piece, "turn", { x: axisOf(piece), y: run.hero.y - 60 })
  },
  step(piece) {
    if (piece.state !== "turns") return
    const from = piece.vx
    piece.turn = from + Math.PI * smooth(Math.min(1, piece.steps / TURN_STEPS))
    if (piece.steps < TURN_STEPS) return
    piece.vx = from === 0 ? Math.PI : 0
    piece.turn = piece.vx
    setState(piece, "")
  },
}
