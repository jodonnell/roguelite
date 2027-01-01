import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { PLUNGE_SPEED } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, isOn, type Piece, setState, tell } from "./piece"

export const CORK_WIDTH = 2.6 * CELL
export const CORK_HEIGHT = 1.1 * CELL
/** For so long it is under, before it comes up again. */
const DUNK_STEPS = 10
/** How far a plunge pushes it down, and how far who stands on it does. */
const DEEP = 0.95 * CELL
const GIVES = 0.16 * CELL
/** It takes along who is no higher over it than this. */
const TAKES = 6 * CELL
const LAUNCH = 42
const POPS = 13
const BOB = 5
const PULL = 0.05
const DRAG = 0.88
const DAMAGE = 20

const ledgeOf = ({ x, y }: Piece) => ({
  left: x - CORK_WIDTH / 2,
  right: x + CORK_WIDTH / 2,
  y,
})

const isOver = (piece: Piece, x: number, y: number, width: number) =>
  Math.abs(x - piece.x) < (CORK_WIDTH + width) / 2 &&
  y > piece.homeY - TAKES &&
  y < piece.homeY + CELL

const dunk = (piece: Piece, run: Run) => {
  if (piece.state === "dunks") return
  setState(piece, "dunks")
  tell(run, piece, "dunks")
}

const pop = (piece: Piece, run: Run) => {
  const { hero } = run
  setState(piece, "")
  tell(run, piece, "pops")
  piece.vy = -POPS
  if (isOver(piece, hero.x, hero.y, hero.width)) {
    hero.vy = -LAUNCH
    hero.isGrounded = false
  }
  for (const foe of run.rooms[run.at].foes) {
    if (foe.stunSteps > 0) continue
    if (!isOver(piece, foe.x, foe.y, foe.width)) continue
    hurtFoe(run, foe, DAMAGE, foe.x < piece.x ? -1 : 1)
  }
}

/**
 * A cork that floats. A plunge pushes it under, and then it comes up like the cork that
 * it is, and shoots whoever is over it into the air.
 */
export const cork: FurnitureKind = {
  ledges: (piece) => [ledgeOf(piece)],
  boxes: (piece) => {
    const { left, right, y } = ledgeOf(piece)
    return [{ left, right, top: y, bottom: y + CORK_HEIGHT }]
  },
  struck(piece, run) {
    if (run.hero.move === "plunge") {
      dunk(piece, run)
      return
    }
    piece.vy = BOB
    tell(run, piece, "bobs")
  },
  landed(piece, run, speed) {
    if (speed >= PLUNGE_SPEED) dunk(piece, run)
    else piece.vy = Math.min(BOB, speed / 4)
  },
  step(piece, run) {
    if (piece.state === "dunks") {
      const part = Math.min(1, piece.steps / DUNK_STEPS)
      piece.y = piece.homeY + DEEP * sinOf((part * Math.PI) / 2)
      if (piece.steps >= DUNK_STEPS) pop(piece, run)
      return
    }
    const rests = piece.homeY + (isOn(run, ledgeOf(piece)) ? GIVES : 0)
    piece.vy = (piece.vy + (rests - piece.y) * PULL) * DRAG
    piece.y += piece.vy
  },
}
