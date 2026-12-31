import type { Box } from "@/src/sim/body"
import { CELL, cellAt } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const PENNY = 1.5 * CELL
/** Lying down, it is so thick. */
const THICK = 0.5 * CELL
const BLOWS = 4
/** Each blow lets it down a little further. */
const SLIPS = 11
const GOLD_BY = 3
const GOLD_BEHIND = 16
const GRAVITY = 0.9
const MOST_SPEED = 22

const lies = ({ state }: Piece) => state === "lies"

const boxes = ({ x, y }: Piece): readonly Box[] => [
  { left: x - PENNY, right: x + PENNY, top: y - PENNY, bottom: y + PENNY },
]

/**
 * A penny as big as a cartwheel, which got stuck in the slot of a money box. Blows
 * let coins by, and it by itself in the end. Its middle hangs at its home.
 */
export const pennyJam: FurnitureKind = {
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  ledges: (piece) => [
    {
      left: piece.x - PENNY,
      right: piece.x + PENNY,
      y: lies(piece) ? piece.y - THICK : -1e6,
    },
  ],
  struck(piece, run, direction) {
    if (piece.state !== "") return
    piece.y += SLIPS
    piece.turn += direction * 0.12
    const isLoose = piece.hits >= BLOWS
    tell(run, piece, isLoose ? "loose" : "rattle")
    spillGold(run, isLoose ? GOLD_BEHIND : GOLD_BY, piece.x, piece.y + PENNY)
    if (isLoose) setState(piece, "falls")
  },
  step(piece, run) {
    if (piece.state !== "falls") return
    const { grid } = run.rooms[run.at]
    piece.vy = Math.min(MOST_SPEED, piece.vy + GRAVITY)
    piece.y += piece.vy
    piece.turn += 0.05
    const row = Math.floor(piece.y / CELL)
    if (cellAt(grid, Math.floor(piece.x / CELL), row) !== "solid") return
    piece.y = row * CELL
    piece.vy = 0
    piece.turn = 0
    setState(piece, "lies")
    tell(run, piece, "crash")
  },
}
