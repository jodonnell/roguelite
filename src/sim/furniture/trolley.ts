import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, tell } from "./piece"

export const TROLLEY_WIDTH = 3.6 * CELL
export const TROLLEY_HEIGHT = 1.4 * CELL
/** Its handles stand up over its top, so that it can be struck by who is on it. */
export const HANDLES = 0.8 * CELL
const PUSH = 17
const DRAG = 0.9875
const SLOWEST = 0.7
const BUMPS = 0.45
/** From this speed on it runs foes over. */
const KNOCKS_FROM = 5
const DAMAGE = 28

const boxAt = ({ x, y }: Piece): Box => ({
  left: x - TROLLEY_WIDTH / 2,
  right: x + TROLLEY_WIDTH / 2,
  top: y - TROLLEY_HEIGHT - HANDLES,
  bottom: y,
})

const isBlocked = (piece: Piece, run: Run) => {
  const { left, right } = boxAt(piece)
  const row = Math.floor((piece.y - 1) / CELL)
  return [left, right - 0.01].some(
    (x) =>
      cellAt(run.rooms[run.at].grid, Math.floor(x / CELL), row) === "solid",
  )
}

/**
 * A trolley for books, on rails. A blow sends it off, with the hero on it if it
 * stands there, and over any foe that is in its way. It can't leave its rails.
 */
export const trolley: FurnitureKind = {
  ledges: ({ x, y }) => [
    {
      left: x - TROLLEY_WIDTH / 2,
      right: x + TROLLEY_WIDTH / 2,
      y: y - TROLLEY_HEIGHT,
    },
  ],
  boxes: (piece) => [boxAt(piece)],
  struck(piece, run, direction) {
    piece.vx = direction * PUSH
    tell(run, piece, "rolls")
  },
  step(piece, run) {
    if (piece.vx === 0) return
    piece.x += piece.vx
    piece.turn += piece.vx / 22
    if (isBlocked(piece, run)) {
      piece.x = piece.wasX
      if (Math.abs(piece.vx) > 2) tell(run, piece, "bumps")
      piece.vx *= -BUMPS
    }
    piece.vx *= DRAG
    if (Math.abs(piece.vx) < SLOWEST) piece.vx = 0
    if (Math.abs(piece.vx) < KNOCKS_FROM) return
    for (const foe of run.rooms[run.at].foes) {
      if (foe.stunSteps > 0 || !overlaps(boxAt(piece), boxOf(foe))) continue
      hurtFoe(run, foe, DAMAGE, piece.vx < 0 ? -1 : 1)
    }
  },
}
