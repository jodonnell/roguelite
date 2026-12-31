import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

export const SPOOL_RADIUS = 1.2 * CELL
const SPEED = 7
const FOE_DAMAGE = 30
/** It comes to rest so far behind the gap. */
const LAST_BIT = 2.4 * CELL

/** Which gap its ribbon lies over by now. `vy` and `spin` keep its two ends. */
export const ribbonOf = ({ state, x, y, vy, spin }: Piece): Ledge => {
  if (state === "" || state === "rolls") return NOWHERE
  return { left: vy, right: state === "spans" ? x : spin, y }
}

const rollOver = (piece: Piece, run: Run) => {
  const box = {
    left: piece.x - 0.8 * SPOOL_RADIUS,
    right: piece.x + 0.8 * SPOOL_RADIUS,
    top: piece.y - 1.8 * SPOOL_RADIUS,
    bottom: piece.y,
  }
  for (const foe of run.rooms[run.at].foes) {
    if (foe.stunSteps > 0 || !overlaps(box, boxOf(foe))) continue
    hurtFoe(run, foe, FOE_DAMAGE, 1)
  }
}

/**
 * A spool of ribbon at the top of a slope that goes down to the right. After a blow it
 * rolls down and on over the next gap, on the ribbon that it lays, which stays there.
 */
export const spool: FurnitureKind = {
  ledges: (piece) => {
    const { state, x, y } = piece
    const isStill = state === "" || state === "lies"
    const half = 0.7 * SPOOL_RADIUS
    const top = { left: x - half, right: x + half, y: y - 2 * SPOOL_RADIUS }
    return [ribbonOf(piece), isStill ? top : NOWHERE]
  },
  boxes: ({ state, x, y }) =>
    state === ""
      ? [
          {
            left: x - SPOOL_RADIUS,
            right: x + SPOOL_RADIUS,
            top: y - 2 * SPOOL_RADIUS,
            bottom: y,
          },
        ]
      : [],
  struck(piece, run) {
    setState(piece, "rolls")
    tell(run, piece, "rolls")
  },
  step(piece, run) {
    if (piece.state === "" || piece.state === "lies") return
    const { grid } = run.rooms[run.at]
    const x = piece.x + SPEED
    if (piece.state === "rolls") {
      const ground = walkTo(grid, piece, x)
      if (ground === null) {
        piece.vy = Math.floor(x / CELL) * CELL
        // The end of a slope lies at a full cell.
        piece.y = Math.round(piece.y / CELL) * CELL
        setState(piece, "spans")
      } else piece.y = ground
    } else if (piece.state === "spans") {
      const column = Math.floor(x / CELL)
      if (cellAt(grid, column, Math.round(piece.y / CELL)) === "solid") {
        piece.spin = column * CELL
        setState(piece, "stops")
        tell(run, piece, "lands")
      }
    } else if (x > piece.spin + LAST_BIT) {
      setState(piece, "lies")
      return
    }
    piece.turn += SPEED / SPOOL_RADIUS
    piece.x = x
    rollOver(piece, run)
  },
}
