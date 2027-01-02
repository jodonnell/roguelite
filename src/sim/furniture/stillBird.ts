import { layPiece } from "@/src/sim/gear/ground"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

export const BIRDS = 3
const BIRD = { apart: 88, width: 60, height: 62 }
/** They have seen enough of whoever is as near as this. */
const MINDS_WITHIN = 3.6 * CELL
const BLOWS = 2
const GOLD = 30

/** Where one of them sits: 0 is the middle, then the right, and then the left. */
export const birdAt = ({ x }: Pick<Piece, "x">, which: number) =>
  x + (which === BIRDS - 1 ? -1 : which) * BIRD.apart

/** Three birds. `length` is which of them is made of tin, and has something in it. */
export const stillBird: FurnitureKind = {
  asks: KEEPS_QUIET,
  // Before the others are gone, nobody can know which it is.
  boxes: (piece) =>
    piece.state === "alone"
      ? [
          boxAround(
            { x: birdAt(piece, piece.length), y: piece.y },
            BIRD.width / 2,
            BIRD.height,
          ),
        ]
      : [],
  struck(piece, run) {
    const at = { x: birdAt(piece, piece.length), y: piece.y - BIRD.height / 2 }
    if (!isPeaceful(run)) piece.hits = 0
    if (piece.hits < BLOWS) {
      tell(run, piece, "clanks", at)
      return
    }
    setState(piece, "open")
    if (!layPiece(run, run.at, { x: at.x, y: piece.y }))
      spillGold(run, GOLD, at.x, at.y)
    tell(run, piece, "found", at)
  },
  step(piece, run) {
    const { hero } = run
    if (piece.state !== "") return
    const isNear =
      Math.abs(hero.x - piece.x) < MINDS_WITHIN &&
      Math.abs(hero.y - piece.y) < 2 * CELL
    if (!isNear) return
    setState(piece, "alone")
    tell(run, piece, "flutters")
  },
}
