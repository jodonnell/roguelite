import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { answerOddment } from "@/src/sim/secrets/recipe"
import {
  boxAround,
  isPeaceful,
  secretOf,
  solve,
} from "@/src/sim/secrets/secret"
import { oneLessAhead } from "@/src/sim/secrets/spared"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

export const POT = { width: 64, height: 70 }
/** It doesn't dare to move while somebody is nearer than this. */
const MINDS_WITHIN = 4.5 * CELL
const SPEED = 2.4
const FLEES_AT = 9
const BEGS_STEPS = 120
const ONE_BLOW = 16
/** What it leaves on its doorstep, and what falls out of it if it has to run. */
const PURSE = 22
const DROPPED = 5

/** Where it lives. `vx` is the way there, and `length` how many cells it is. */
export const holeOf = ({ homeX, vx, length }: Piece) =>
  homeX + vx * length * CELL

const isMinded = ({ x, y }: Piece, { hero }: Run) =>
  Math.abs(hero.x - x) < MINDS_WITHIN && Math.abs(hero.y - y) < 3 * CELL

const isHome = (piece: Piece) =>
  piece.vx !== 0 && (holeOf(piece) - piece.x) * piece.vx <= 0

const goHome = (piece: Piece, run: Run) => {
  piece.x = holeOf(piece)
  const isSaved = piece.state !== "flees"
  setState(piece, isSaved ? "home" : "gone")
  if (!isSaved) return
  const at = { x: piece.x, y: piece.y - POT.height }
  tell(run, piece, "waves", at)
  spillGold(run, PURSE, at.x, at.y)
  oneLessAhead(run)
  answerOddment(run, piece, at)
}

/** A foe that hid under a pot when the others fought. `spin` is how often it was hit. */
export const shyPot: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    ["flees", "gone", "home"].includes(piece.state)
      ? []
      : [boxAround(piece, POT.width / 2, POT.height)],
  struck(piece, run) {
    if (piece.state === "begs" && piece.steps < ONE_BLOW) return
    const top = { x: piece.x, y: piece.y - POT.height }
    if (!isPeaceful(run) || piece.spin === 0) {
      if (isPeaceful(run)) piece.spin = 1
      setState(piece, "begs")
      tell(run, piece, "begs", top)
      return
    }
    setState(piece, "flees")
    tell(run, piece, "flees", top)
    spillGold(run, DROPPED, top.x, top.y)
    // It won't come back, and it won't tell what it knew.
    const laid = secretOf(run, piece)
    if (laid) solve(run, laid)
  },
  step(piece, run) {
    if (piece.state === "home" || piece.state === "gone") return
    if (piece.state === "flees") {
      piece.x += piece.vx * FLEES_AT
      if (isHome(piece)) goHome(piece, run)
      return
    }
    if (!isPeaceful(run)) return
    if (piece.state === "begs" && piece.steps < BEGS_STEPS) return
    const next = isMinded(piece, run) ? "ducks" : "tiptoes"
    if (piece.state !== next) {
      setState(piece, next)
      tell(run, piece, next, { x: piece.x, y: piece.y - POT.height })
    }
    if (next === "ducks") return
    piece.x += piece.vx * SPEED
    if (isHome(piece)) goHome(piece, run)
  },
}
