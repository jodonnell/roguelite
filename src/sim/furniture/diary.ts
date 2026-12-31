import { boxOf, type Box, type Direction, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  isOn,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** From the spine of the book to the wall of the well. */
export const PAGE_LONG = 15 * CELL
const TURN_STEPS = 48
const FOE_DAMAGE = 25
const THROW_UP = 19
const THROW_ASIDE = 13

/** The spine is between two cells, in the middle of the well. */
export const spineOf = ({ x }: Piece) => x + CELL / 2

/** On which side it lies, or lay before it began to turn. */
export const sideOf = ({ vx }: Piece): Direction => (vx > 0 ? 1 : -1)

/** How far it has turned over, from 0 to 1. */
export const turnedOf = ({ state, steps }: Piece) => {
  const part = Math.min(1, steps / TURN_STEPS)
  return state === "turns" ? part * part * (3 - 2 * part) : 0
}

const pageOf = (piece: Piece): Ledge => {
  const spine = spineOf(piece)
  const end = spine + sideOf(piece) * PAGE_LONG
  return {
    left: Math.min(spine, end),
    right: Math.max(spine, end),
    y: piece.y,
  }
}

const sweep = (piece: Piece, run: Run) => {
  const { left, right, y } = pageOf(piece)
  const over: Box = { left, right, top: y - CELL, bottom: y + 2.5 * CELL }
  const away: Direction = sideOf(piece) > 0 ? -1 : 1
  for (const foe of run.rooms[run.at].foes) {
    if (overlaps(over, boxOf(foe))) hurtFoe(run, foe, FOE_DAMAGE, away)
  }
}

const boxes = (piece: Piece): readonly Box[] => {
  const x = spineOf(piece)
  const { y } = piece
  return [{ left: x - 48, right: x + 48, top: y - 3 * CELL, bottom: y }]
}

/**
 * One great page of the diary that got stuck in the well. It shuts the way down on
 * the side that it lies on. A blow turns it over, with all that is on it.
 */
export const diary: FurnitureKind = {
  ledges: (piece) => [piece.state === "" ? pageOf(piece) : NOWHERE],
  /** Where it curls up from the spine. */
  boxes,
  /** There it lies on one side of it. */
  asks: (piece) => {
    if (piece.state !== "") return []
    const spine = spineOf(piece)
    const isRight = sideOf(piece) > 0
    return boxes(piece).map((box) => ({
      ...box,
      left: isRight ? spine : box.left,
      right: isRight ? box.right : spine,
    }))
  },
  struck(piece, run) {
    if (piece.state !== "") return
    const { hero } = run
    if (isOn(run, pageOf(piece))) {
      hero.vy = -THROW_UP
      hero.vx = -sideOf(piece) * THROW_ASIDE
      hero.isGrounded = false
      hero.isJumping = false
      hero.coyote = 0
    }
    sweep(piece, run)
    setState(piece, "turns")
    tell(run, piece, "turns")
  },
  step(piece, run) {
    if (piece.state !== "turns" || piece.steps < TURN_STEPS) return
    piece.vx = -sideOf(piece)
    setState(piece, "")
    tell(run, piece, "lies", { x: piece.x + piece.vx * 6 * CELL, y: piece.y })
  },
}
