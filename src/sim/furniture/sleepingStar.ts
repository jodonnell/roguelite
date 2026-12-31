import { boxOf, overlaps } from "@/src/sim/body"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

export const STAR = 34
/** So long it stays awake by itself, and for the last part of that it blinks. */
export const STAR_STEPS = 24 * 60
export const STAR_TIRES = 5 * 60
/** The gold of each of them. */
const GOLD = 11

const boxAt = ({ x, homeY }: Piece) => {
  const y = homeY - STAR
  return { left: x - STAR, right: x + STAR, top: y - STAR, bottom: y + STAR }
}

const starsIn = (run: Run) =>
  run.rooms[run.at].pieces.filter(({ kind }) => kind === "sleepingStar")

const wake = (star: Piece, run: Run) => {
  if (star.state !== "") return
  const middle = { x: star.x, y: star.homeY - STAR }
  setState(star, "awake")
  const all = starsIn(run)
  star.length = all.filter(({ state }) => state === "awake").length
  tell(run, star, "wakes", middle)
  if (star.length < all.length) return
  for (const one of all) {
    setState(one, "wished")
    spillGold(run, GOLD, one.x, one.homeY - STAR)
  }
  tell(run, star, "all", middle)
}

/**
 * One of seven stars that have dozed off. When all are awake at once, they rain gold.
 * `length` is how many were awake when this one woke, which is how high it sings.
 */
export const sleepingStar: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => (piece.state === "wished" ? [] : [boxAt(piece)]),
  struck: wake,
  step(piece, run) {
    if (piece.state === "awake" && piece.steps >= STAR_STEPS) {
      setState(piece, "")
      tell(run, piece, "dozes", { x: piece.x, y: piece.homeY - STAR })
    }
    if (piece.state === "" && overlaps(boxOf(run.hero), boxAt(piece))) {
      wake(piece, run)
    }
  },
}
