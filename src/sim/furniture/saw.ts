import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { spillCake, spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  type Piece,
  type Stones,
  setState,
  tell,
} from "./piece"

export const SAW_LENGTH = 16 * CELL
/** Its handles stand up over its back, so that who is on it can strike them. */
export const HANDLE = 1.3 * CELL
/** So far it goes to each side of where it was left. */
const STROKE = 2.5 * CELL
const SPEED = 11
const DAMAGE = 32
/** So many strokes, and it is through. */
export const STROKES = 5
/** What it saws off: so many cells to each side of its middle, and so many down. */
export const SAWN = { aside: 2, down: 3 }
/** Time to get out from under it. */
export const CRACK_STEPS = 44
const GRAVITY = 1.1
const MOST_SPEED = 24
const FOE_DAMAGE = 60
const HERO_DAMAGE = 12
const GOLD = 40

/** The stone right under the saw, which it is about to saw off. */
export const sawnCells = ({ homeX, homeY }: Piece): Stones =>
  Array.from({ length: SAWN.down }, (_, i) => ({
    row: homeY / CELL + i,
    from: homeX / CELL - SAWN.aside,
    to: homeX / CELL + SAWN.aside,
  }))

/** `turn` is how far what was sawn off has fallen. */
const sawnBox = ({ homeX, homeY, turn }: Piece): Box => ({
  left: homeX - SAWN.aside * CELL,
  right: homeX + SAWN.aside * CELL,
  top: homeY + turn,
  bottom: homeY + SAWN.down * CELL + turn,
})

const bladeOf = ({ x, y }: Piece): Box => ({
  left: x - SAW_LENGTH / 2,
  right: x + SAW_LENGTH / 2,
  top: y - CELL,
  bottom: y,
})

const goOn = (piece: Piece, run: Run) => {
  const way = piece.vx < 0 ? -1 : 1
  const end = piece.homeX + way * STROKE
  piece.x += piece.vx
  if ((end - piece.x) * way <= 0) {
    piece.x = end
    piece.vx = 0
  }
  for (const foe of run.rooms[run.at].foes) {
    if (foe.stunSteps > 0 || !overlaps(bladeOf(piece), boxOf(foe))) continue
    hurtFoe(run, foe, DAMAGE, way)
  }
  if (piece.vx === 0 && piece.state === "" && piece.spin >= STROKES) {
    setState(piece, "cracks")
    tell(run, piece, "cracks", { x: piece.homeX, y: piece.homeY })
  }
}

const fall = (piece: Piece, run: Run) => {
  const { grid, foes } = run.rooms[run.at]
  const { hero } = run
  piece.vy = Math.min(MOST_SPEED, piece.vy + GRAVITY)
  piece.turn += piece.vy
  const box = sawnBox(piece)
  for (const foe of foes) {
    if (foe.stunSteps > 0 || !overlaps(box, boxOf(foe))) continue
    hurtFoe(run, foe, FOE_DAMAGE, foe.x < piece.homeX ? -1 : 1)
  }
  if (overlaps(box, boxOf(hero)))
    hurtHero(run, HERO_DAMAGE, piece.homeX, { piece: piece.kind })
  const row = Math.floor(box.bottom / CELL)
  if (cellAt(grid, Math.floor(piece.homeX / CELL), row) !== "solid") return
  piece.turn -= box.bottom - row * CELL
  setState(piece, "lies")
  const at = { x: piece.homeX, y: row * CELL }
  tell(run, piece, "crash", at)
  spillGold(run, GOLD, at.x, at.y - CELL)
  spillCake(run, at.x, at.y - CELL)
}

const boxes = (piece: Piece): Box[] => {
  const { left, right, top, bottom } = bladeOf(piece)
  return [
    { left, right: left + CELL, top: top - HANDLE, bottom },
    { left: right - CELL, right, top: top - HANDLE, bottom },
  ]
}

const canSaw = ({ vx, state }: Piece) =>
  vx === 0 && (state === "" || state === "lies")

/** Which of its ends can't be pushed any further: the left one, the right one or none. */
const spentEnd = ({ x, homeX }: Piece) =>
  [homeX + STROKE, homeX - STROKE].indexOf(x)

/**
 * A saw for two, stuck in a wall. It goes the way it is struck, with whoever is on
 * it, and has to be pushed and pulled by turns. `spin` counts its strokes.
 */
export const saw: FurnitureKind = {
  stones: (piece) => (piece.state === "lies" ? [] : sawnCells(piece)),
  ledges(piece) {
    const { left, right, top } = bladeOf(piece)
    return [{ left, right, y: top }]
  },
  boxes,
  asks: (piece) =>
    canSaw(piece) ? boxes(piece).filter((_, i) => i !== spentEnd(piece)) : [],
  struck(piece, run, direction) {
    if (piece.vx !== 0) return
    if (piece.x === piece.homeX + direction * STROKE) {
      tell(run, piece, "sticks")
      return
    }
    piece.vx = direction * SPEED
    piece.spin += 1
    tell(run, piece, "saws")
  },
  step(piece, run) {
    if (piece.vx !== 0) goOn(piece, run)
    if (piece.state === "cracks" && piece.steps >= CRACK_STEPS) {
      const { grid } = run.rooms[run.at]
      for (const { row, from, to } of sawnCells(piece)) {
        grid[row].fill("empty", from, to)
      }
      setState(piece, "falls")
    }
    if (piece.state === "falls") fall(piece, run)
  },
}
