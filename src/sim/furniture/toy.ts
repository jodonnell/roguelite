import { boxAround } from "@/src/sim/secrets/secret"
import { type Toy, TOYS } from "@/src/sim/hidden/lore"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

const TOY = { width: 76, height: 84 }
/** For so long it is on its way. */
export const FLIES_STEPS = 40

/** Two that are struck within so many steps are struck by one blow. */
const SAME_BLOW = 16

const toysIn = (run: Run) =>
  run.rooms[run.at].pieces.filter(({ kind }) => kind === "toy")

export const toyOf = (piece: Piece, run: Run): Toy =>
  TOYS[toysIn(run).indexOf(piece)]

/**
 * One of the things for the small house. A blow sends it in, and what was there comes
 * out again: there is only room for one.
 */
export const toy: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "in" ? [] : [boxAround(piece, TOY.width / 2, TOY.height)],
  struck(piece, run) {
    const { lore } = run.hidden
    if (!lore) return
    // A blow that meets two of them is for the one that is nearer.
    const far = (one: Piece) => Math.abs(one.x - run.hero.x)
    const isForOther = toysIn(run).some(
      (one) =>
        one.state === "in" && one.steps < SAME_BLOW && far(one) < far(piece),
    )
    if (isForOther) return
    for (const other of toysIn(run)) {
      if (other.state === "in") setState(other, "")
    }
    setState(piece, "in")
    lore.small = toyOf(piece, run)
    tell(run, piece, "goes", { x: piece.x, y: piece.y - TOY.height / 2 })
  },
  step(piece, run) {
    const isIn = run.hidden.lore?.small === toyOf(piece, run)
    if (isIn && piece.state === "") setState(piece, "in")
  },
}
