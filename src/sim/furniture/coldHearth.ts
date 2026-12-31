import { goIn } from "@/src/sim/hidden/goIn"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, tell } from "./piece"

export const HEARTH = { width: 250, height: 250 }
/** How far from its middle one still stands in the fire, if there were one. */
const WITHIN = 74
/** For so many steps one has to look up. */
const DRAWS_STEPS = 44

const isIn = ({ x, y }: Piece, { hero }: Run) =>
  Math.abs(hero.x - x) < WITHIN && Math.abs(hero.y - y) < 2 && hero.isGrounded

/**
 * A hearth that no fire was ever lit in. Its flue draws up whoever looks into it.
 * `turn` is how strongly it does, from 0 to 1.
 */
export const coldHearth: FurnitureKind = {
  step(piece, run) {
    const { hero } = run
    const isLooking =
      isPeaceful(run) &&
      isIn(piece, run) &&
      hero.held.up &&
      hero.move === "free" &&
      Math.abs(hero.vx) < 1
    if (run.hidden.going) return
    if (isLooking && piece.turn === 0) tell(run, piece, "draws")
    piece.turn = Math.max(
      0,
      Math.min(1, piece.turn + (isLooking ? 1 : -1.6) / DRAWS_STEPS),
    )
    if (piece.turn >= 1) goIn(piece, run)
  },
}
