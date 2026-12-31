import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

export const BOOKS = 5
/** How thick and how high they are, and how far apart they stand. */
export const BOOK_THICK = CELL
export const BOOK_LONG = 6 * CELL
const BOOK_APART = 2 * CELL
/** The first wobbles for so long, which gives time to get away. */
const WOBBLE_STEPS = 26
const NEXT_STEPS = 4
const TIP_STEPS = 22
const FOE_DAMAGE = 30
const HERO_DAMAGE = 10

/** The foot of a book: its number counts from the one that is struck. */
export const footOf = ({ x }: Piece, book: number) => x + book * BOOK_APART

/** How far a book has fallen over: 0 while it stands, and 1 when it lies. */
export const tippedOf = ({ state, steps }: Piece, book: number, alpha = 0) => {
  if (state === "lie") return 1
  if (state !== "fall") return 0
  const part = (steps + alpha - WOBBLE_STEPS - book * NEXT_STEPS) / TIP_STEPS
  return Math.max(0, Math.min(1, part)) ** 2
}

/** The last lies on the floor, and each lies on the one after it. */
export const layerOf = (book: number) => BOOKS - 1 - book

const lyingOn = (piece: Piece, book: number) => {
  const left = footOf(piece, book)
  const top = piece.y - (layerOf(book) + 1) * BOOK_THICK
  return { left, right: left + BOOK_LONG, top, bottom: top + BOOK_THICK }
}

/** Whoever is where a book comes down is hit by it. */
const landOn = (piece: Piece, run: Run, book: number) => {
  const box = { ...lyingOn(piece, book), bottom: piece.y }
  for (const foe of run.rooms[run.at].foes) {
    if (overlaps(box, boxOf(foe))) hurtFoe(run, foe, FOE_DAMAGE, 1)
  }
  if (overlaps(box, boxOf(run.hero)))
    hurtHero(run, HERO_DAMAGE, box.left, { type: "piece", kind: piece.kind })
}

/**
 * A row of a giant's books on end. A blow at the first has them fall over, one after
 * the other. Then they lie as a stair, which goes up towards the first.
 */
export const readingPile: FurnitureKind = {
  ledges: (piece) =>
    Array.from({ length: BOOKS }, (_, book) => {
      const tipped = tippedOf(piece, book)
      const { left, right, top } = lyingOn(piece, book)
      if (tipped === 1) return { left, right, y: top }
      if (tipped > 0) return NOWHERE
      const foot = footOf(piece, book)
      return { left: foot - BOOK_THICK, right: foot, y: piece.y - BOOK_LONG }
    }),
  boxes(piece) {
    if (piece.state !== "") return []
    const { x, y } = piece
    return [{ left: x - BOOK_THICK, right: x, top: y - BOOK_LONG, bottom: y }]
  },
  struck(piece, run) {
    setState(piece, "fall")
    tell(run, piece, "wobbles")
  },
  step(piece, run) {
    if (piece.state !== "fall") return
    for (let book = 0; book < BOOKS; book += 1) {
      const isDown = tippedOf(piece, book) === 1
      const wasDown = tippedOf({ ...piece, steps: piece.steps - 1 }, book) === 1
      if (!isDown || wasDown) continue
      const { left, right, bottom } = lyingOn(piece, book)
      landOn(piece, run, book)
      tell(run, piece, "slams", { x: (left + right) / 2, y: bottom })
    }
    if (tippedOf(piece, BOOKS - 1) === 1) setState(piece, "lie")
  },
}
