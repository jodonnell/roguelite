import { CELL } from "@/src/sim/grid"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"
import { BOOK_HIGH } from "./tornBook"

/** How high it lies in the draft. */
export const PAGE_HIGH = 84
const MINDS_WITHIN = 4.2 * CELL
const FASTEST = 14
const SPEEDS_UP = 0.35
const THERE = 24

const bookIn = (run: Run) =>
  run.rooms[run.at].pieces.find(({ kind }) => kind === "tornBook")

/** Where it wants to go: to a door, or home. */
const goalOf = (piece: Piece, run: Run) => {
  if (piece.length < 0) {
    const book = bookIn(run)
    return { x: book?.x ?? piece.x, y: (book?.y ?? piece.y) - BOOK_HIGH }
  }
  const { side, box } = run.rooms[run.at].doors[piece.length]
  const [x, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2]
  const isUpright = side === "left" || side === "right"
  return { x, y: isUpright ? box.bottom - PAGE_HIGH : y }
}

const arrive = (piece: Piece, run: Run) => {
  setState(piece, "gone")
  const next = run.castle.rooms[run.at].exits[piece.length]
  if (!next) {
    const book = bookIn(run)
    if (!book) return
    setState(book, "whole")
    return
  }
  tell(run, piece, "leaves")
  const mate = run.rooms[next.to].pieces.find(({ kind }) => kind === piece.kind)
  if (mate) setState(mate, "rests")
}

/** `length` is the door that it flies to, or -1 where its book is. */
export const strayPage: FurnitureKind = {
  step(piece, run) {
    const { hero } = run
    if (piece.state === "rests") {
      const isNear =
        Math.hypot(hero.x - piece.x, hero.y - piece.y) < MINDS_WITHIN
      if (!isNear || !isPeaceful(run)) return
      setState(piece, "flies")
      piece.y -= PAGE_HIGH
      piece.wasY = piece.y
      tell(run, piece, "flies")
      return
    }
    if (piece.state !== "flies") return
    const goal = goalOf(piece, run)
    const far = Math.hypot(goal.x - piece.x, goal.y - piece.y)
    // It takes a turn in the air first, so that one sees where it goes.
    const speed = Math.min(FASTEST, Math.max(0.8, piece.steps * SPEEDS_UP - 5))
    if (far < THERE + speed) {
      arrive(piece, run)
      return
    }
    piece.x += ((goal.x - piece.x) / far) * speed
    piece.y += ((goal.y - piece.y) / far) * speed
  },
}
