import { almanacFor } from "@/src/sim/almanac"
import { putBundle } from "@/src/sim/finds/offers"
import { giveWards } from "@/src/sim/folk/boons"
import { tellFound } from "@/src/sim/secrets/low/low"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How wide each book is, and how high their shelf and their tops are. */
export const SPINE = 58
export const SHELF = { foot: 40, top: 178 }
/** A blow is meant for the book that is so far before the hero. */
const BEFORE = 34
const ONE_BLOW = 14
/** The cat stretches, and is gone. */
export const STRETCHES = 90
/** What a cat brings if there is no bundle: moths, each of which takes a blow. */
const MOTHS = 2

export const isSorted = ({ met }: Piece) => met.every((book, i) => book === i)

/** The place in the row that the hero would strike now, from the left. */
export const slotBefore = ({ x }: Piece, { hero }: Run) => {
  const at = (hero.x + hero.facing * BEFORE - x) / SPINE + 1.5
  return Math.max(0, Math.min(3, Math.round(at)))
}

/** `met` is which of the books stands where. A book goes to the end that it is struck to. */
export const catBooks: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "wakes" || piece.state === "gone"
      ? []
      : [boxAround(piece, 2 * SPINE, SHELF.top)],
  struck(piece, run, direction) {
    if (piece.state === "moves" && piece.steps < ONE_BLOW) return
    const slot = slotBefore(piece, run)
    const at = { x: piece.x + (slot - 1.5) * SPINE, y: piece.y - 110 }
    if (!isPeaceful(run) || slot === (direction > 0 ? 3 : 0)) {
      tell(run, piece, "thuds", at)
      return
    }
    const order = [...piece.met]
    const [book] = order.splice(slot, 1)
    piece.met = direction > 0 ? [...order, book] : [book, ...order]
    const isDone = isSorted(piece)
    setState(piece, isDone ? "wakes" : "moves")
    tell(run, piece, isDone ? "purrs" : "slides", at)
  },
  step(piece, run) {
    if (piece.state !== "wakes" || piece.steps < STRETCHES) return
    setState(piece, "gone")
    const at = { x: piece.x + 3 * SPINE, y: piece.y - SHELF.foot }
    if (almanacFor(run.gone, run.part).has("custom", "finds"))
      putBundle(run, piece.x, piece.y - SHELF.foot)
    else giveWards(run, MOTHS)
    tell(run, piece, "leaves", at)
    tellFound(run, "catBooks", { x: piece.x, y: piece.y - 120 })
  },
}
