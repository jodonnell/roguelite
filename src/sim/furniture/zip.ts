import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  type Piece,
  type Stones,
  setState,
  tell,
} from "./piece"

/** So many cells of the floor are zip. The slider starts on the first of them. */
export const ZIP_CELLS = 22
export const SLIDER = { half: 1.2 * CELL, high: 0.9 * CELL }
/** Its tag stands up from it, so that who is on it can strike that. */
const TAG = { half: 0.35 * CELL, high: 2.4 * CELL }
const SPEED = 10
const DAMAGE = 28

const startOf = ({ homeX }: Piece) => homeX - CELL / 2
/** Where the slider stops when all of it is open. */
const farOf = (piece: Piece) => piece.homeX + (ZIP_CELLS - 1) * CELL

export const zipCells = (piece: Piece): Stones => {
  const from = Math.floor(startOf(piece) / CELL)
  return [{ row: piece.homeY / CELL, from, to: from + ZIP_CELLS }]
}

const bodyOf = ({ x, y }: Piece): Box => ({
  left: x - SLIDER.half,
  right: x + SLIDER.half,
  top: y - SLIDER.high,
  bottom: y,
})

/** Whether somebody is in a cell of it that is about to close. */
const isInWay = (run: Run, box: Box) => {
  const { foes } = run.rooms[run.at]
  return [run.hero, ...foes].some((body) => overlaps(box, boxOf(body)))
}

/** All behind the slider is open, and all before it is closed. Tells whether it can be. */
const lay = (piece: Piece, run: Run): boolean => {
  const { grid } = run.rooms[run.at]
  const [{ row, from, to }] = zipCells(piece)
  // At its first end nothing is open, and at the other all of it is.
  const share = (piece.x - piece.homeX) / (farOf(piece) - piece.homeX)
  const edge = from + Math.round(share * ZIP_CELLS)
  for (let column = from; column < to; column += 1) {
    const cell = column < edge ? "empty" : "solid"
    if (grid[row][column] === cell) continue
    const box = {
      left: column * CELL,
      right: (column + 1) * CELL,
      top: row * CELL + 1,
      bottom: (row + 1) * CELL,
    }
    if (cell === "solid" && isInWay(run, box)) return false
    grid[row][column] = cell
  }
  return true
}

const boxes = (piece: Piece): Box[] => {
  const { x, y } = piece
  const tag = {
    left: x - TAG.half,
    right: x + TAG.half,
    top: y - TAG.high,
    bottom: y,
  }
  return [bodyOf(piece), tag]
}

/**
 * A zip that is a floor. A blow sends its slider along, with whoever is on it, and the
 * floor opens behind that. On its way back it closes again, but never on anybody.
 */
export const zip: FurnitureKind = {
  stones: zipCells,
  ledges(piece) {
    const { left, right, top } = bodyOf(piece)
    return [{ left, right, y: top }]
  },
  boxes,
  asks: (piece) => (piece.vx === 0 ? boxes(piece).slice(1) : []),
  struck(piece, run, direction) {
    if (piece.vx !== 0) return
    const end = direction > 0 ? farOf(piece) : piece.homeX
    if (piece.x === end) {
      tell(run, piece, "sticks")
      return
    }
    piece.vx = direction * SPEED
    setState(piece, "runs")
    tell(run, piece, direction > 0 ? "opens" : "closes")
  },
  step(piece, run) {
    if (piece.vx === 0) return
    const way = piece.vx > 0 ? 1 : -1
    const to = piece.x + piece.vx
    piece.x = Math.max(piece.homeX, Math.min(farOf(piece), to))
    if (!lay(piece, run)) {
      piece.vx = SPEED
      tell(run, piece, "catches")
      return
    }
    for (const foe of run.rooms[run.at].foes) {
      if (foe.stunSteps > 0 || !overlaps(bodyOf(piece), boxOf(foe))) continue
      hurtFoe(run, foe, DAMAGE, way)
    }
    if (piece.x === to) return
    piece.vx = 0
    setState(piece, "")
    tell(run, piece, "stops")
  },
}
