import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, type Ledge, tell } from "./piece"

/** It creaks again after so many steps, if somebody still walks on it. */
const EVERY = 24
const WALKS = 1.2
const TREMBLES = 12

/** The board of the floor that it is. */
export const boardOf = ({
  homeX,
  homeY,
  length,
}: Readonly<{ homeX: number; homeY: number; length: number }>): Ledge => ({
  left: homeX - (length * CELL) / 2,
  right: homeX + (length * CELL) / 2,
  y: homeY,
})

/** A loose board in a quiet floor. Whoever walks on it is heard, and whoever stands there isn't. */
export const creaker: FurnitureKind = {
  step(piece, run) {
    const { hero } = run
    const { left, right, y } = boardOf(piece)
    const isOnIt = hero.isGrounded && Math.abs(hero.y - y) < 2
    if (!isOnIt || hero.x < left || hero.x > right) return
    if (Math.abs(hero.vx) < WALKS || piece.steps < EVERY) return
    piece.steps = 0
    piece.trembles = TREMBLES
    tell(run, piece, "creaks", { x: hero.x, y })
  },
}
