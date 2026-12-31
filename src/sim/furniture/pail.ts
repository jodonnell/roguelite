import { CELL, cellAt } from "@/src/sim/grid"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { mateOf, PAIL } from "./leak"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How fast a blow sends it off. */
const PUSHED = 13
const SLOWS = 0.9
/** It rings against what is in its way, and comes back: never into a corner. */
const FROM_WALL = CELL
/** In a puddle it stands still at once. */
const PUDDLE = 30

const canBe = (run: Run, x: number, y: number) => {
  const { grid } = run.rooms[run.at]
  return [-1, 1].every((side) => {
    const column = Math.floor((x + side * (PAIL.width / 2 + FROM_WALL)) / CELL)
    const floor = cellAt(grid, column, y / CELL)
    return (
      cellAt(grid, column, y / CELL - 1) === "empty" &&
      (floor === "solid" || floor === "platform")
    )
  })
}

const slide = (piece: Piece, run: Run) => {
  if (piece.state === "under" || piece.vx === 0) return
  const from = piece.x
  if (!canBe(run, from + piece.vx, piece.y)) {
    piece.vx *= -0.8
    tell(run, piece, "clanks")
  }
  const to = piece.x + piece.vx
  if (canBe(run, to, piece.y)) piece.x = to
  piece.vx *= SLOWS
  if (Math.abs(piece.vx) < 0.3) piece.vx = 0
  const puddle = mateOf(run, "leak")
  if (!puddle) return
  const [left, right] = [Math.min(from, to), Math.max(from, to)]
  if (puddle.x < left - PUDDLE || puddle.x > right + PUDDLE) return
  piece.vx = 0
  piece.x = puddle.x
  setState(piece, "under")
  tell(run, piece, "splashes")
}

/** It goes along the floor, away from whoever strikes it. */
export const pail: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxAround(piece, PAIL.width / 2, PAIL.height)],
  struck(piece, run, direction) {
    tell(run, piece, "clanks")
    if (!isPeaceful(run) || piece.state === "under") return
    const away = piece.x - run.hero.x
    piece.vx = PUSHED * (Math.abs(away) > 4 ? Math.sign(away) : direction)
  },
  step: slide,
}
