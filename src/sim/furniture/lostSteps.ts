import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import type { Box } from "@/src/sim/body"
import { isPeaceful } from "@/src/sim/secrets/secret"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** The wall is so many cells from the middle of the prints. */
export const LAST_STEP = 4
const WALL = (LAST_STEP - 0.5) * CELL
/** How far before the wall it can be struck, and how high. */
const BEFORE = 24
const HIGH = 2 * CELL
const BLOWS = 2
const GOLD = 34

/** The face of the wall. */
export const faceOf = ({ x, vx }: Pick<Piece, "x" | "vx">) => x + vx * WALL

const faceBox = (piece: Piece): Box => {
  const x = faceOf(piece)
  return {
    left: x - (piece.vx > 0 ? BEFORE : 0),
    right: x + (piece.vx > 0 ? 0 : BEFORE),
    top: piece.y - HIGH,
    bottom: piece.y,
  }
}

/** Footprints that go on into a wall, to the side of `vx`. Somebody keeps gold there. */
export const lostSteps: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => (piece.state === "" ? [faceBox(piece)] : []),
  struck(piece, run) {
    const at = { x: faceOf(piece) - piece.vx * 20, y: piece.y - CELL }
    if (!isPeaceful(run)) piece.hits = 0
    if (piece.hits < BLOWS) {
      tell(run, piece, "knocks", at)
      return
    }
    setState(piece, "open")
    spillGold(run, GOLD, at.x, at.y)
    tell(run, piece, "found", at)
  },
}
