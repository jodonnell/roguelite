import { CELL } from "@/src/sim/grid"
import {
  boxAround,
  isPeaceful,
  secretOf,
  solve,
} from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How large it is to each side of its middle, and how high that is over the floor. */
export const SHUTTERS = { wide: 52, tall: 62, high: 190 }
/** From here on it knows that somebody is there. */
const NOTICES_WITHIN = 8 * CELL
/** How far it peeps out at those who are farther away. */
const PEEPS = 0.3
/** So many steps with one's back to it, and it is open. */
const DARES_STEPS = 130
const SLAMS_BY = 0.16

const isNear = ({ x, y }: Piece, { hero }: Run) =>
  Math.hypot(hero.x - x, hero.y - y) < NOTICES_WITHIN

/** It dares to open for one who stands still and doesn't look. */
const isLeftAlone = (piece: Piece, { hero }: Run) =>
  hero.isGrounded &&
  hero.move === "free" &&
  Math.abs(hero.vx) < 0.5 &&
  (piece.x - hero.x) * hero.facing < 0

const slam = (piece: Piece, run: Run) => {
  if (piece.turn > PEEPS / 2 && piece.state !== "slams") {
    tell(run, piece, "slams", { x: piece.x, y: piece.y - SHUTTERS.high })
  }
  if (piece.state !== "slams") setState(piece, "slams")
  piece.turn = Math.max(0, piece.turn - SLAMS_BY)
}

/** A window that is shy. `turn` is how far it is open, from 0 to 1. */
export const shyShutters: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ state, x, y }) =>
    state === "open"
      ? []
      : [
          boxAround(
            { x, y: y - SHUTTERS.high + SHUTTERS.tall },
            SHUTTERS.wide,
            2 * SHUTTERS.tall,
          ),
        ],
  struck: slam,
  step(piece, run) {
    if (piece.state === "open") return
    if (!isNear(piece, run)) {
      if (piece.state !== "") setState(piece, "")
      const by = Math.sign(PEEPS - piece.turn) / DARES_STEPS
      piece.turn = Math.min(PEEPS, piece.turn + Math.max(by, -SLAMS_BY))
      return
    }
    if (!isPeaceful(run) || !isLeftAlone(piece, run)) {
      slam(piece, run)
      return
    }
    if (piece.state !== "dares") setState(piece, "dares")
    piece.turn = Math.min(1, piece.turn + 1 / DARES_STEPS)
    if (piece.turn < 1) return
    setState(piece, "open")
    tell(run, piece, "opens", { x: piece.x, y: piece.y - SHUTTERS.high })
    const laid = secretOf(run, piece)
    if (laid) solve(run, laid)
  },
}
