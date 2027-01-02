import { almanacFor } from "@/src/sim/almanac"
import { putBundle } from "@/src/sim/finds/offers"
import { giveWards } from "@/src/sim/folk/boons"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How wide a book is, and how high the shelf that they stand on and their tops are. */
export const BOOK = { wide: 46, foot: 30, top: 150 }
export const BOOKS = 5
/** Which of them comes out, one after the other. */
export const COMES_OUT = [3, 0, 2] as const
/** It takes the next a moment. */
export const NEXT_STEPS = 24
const MOTHS = 1

export const bookAt = ({ x }: Pick<Piece, "x">, which: number) =>
  x + (which - (BOOKS - 1) / 2) * BOOK.wide

/** A row of books, of which one sticks out. `length` is how many were pushed in, from 1. */
export const pushyBooks: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === ""
      ? [
          boxAround(
            { x: bookAt(piece, COMES_OUT[piece.length - 1]), y: piece.y },
            BOOK.wide / 2,
            BOOK.top,
          ),
        ]
      : [],
  struck(piece, run) {
    const x = bookAt(piece, COMES_OUT[piece.length - 1])
    const at = { x, y: piece.y - 100 }
    if (!isPeaceful(run)) {
      tell(run, piece, "thuds", at)
      return
    }
    if (piece.length < COMES_OUT.length) {
      piece.length += 1
      setState(piece, "turns")
      tell(run, piece, "slides", at)
      return
    }
    setState(piece, "done")
    if (almanacFor(run.gone, run.part).has("custom", "finds"))
      putBundle(run, piece.x, piece.y)
    else giveWards(run, MOTHS)
    tell(run, piece, "found", { x: piece.x, y: piece.y - 120 })
  },
  step(piece) {
    if (piece.state === "turns" && piece.steps >= NEXT_STEPS)
      setState(piece, "")
  },
}
