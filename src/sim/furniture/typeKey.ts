import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box, Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { bowlOver } from "./fight"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const KEY_WIDTH = 2.2 * CELL
export const KEY_HIGH = 0.9 * CELL
/** It goes down by so much. */
const SINKS = 0.3 * CELL
const SINK_STEPS = 4
/** The arm of its letter, from the hinge between the keys to the letter. */
export const ARM = 4.6 * CELL
/** The letter is so large to each side. */
export const LETTER = 0.75 * CELL
/** It lies still for so long after the key went down, then flies, stays, and falls back. */
const LIES = 9
const FLIES = 9
const STAYS = 16
const FALLS = 26
const DAMAGE = 34

/** To the middle of the machine. */
export const wayOf = (piece: Piece, run: Run): Direction =>
  piece.homeX < (run.rooms[run.at].grid[0].length * CELL) / 2 ? 1 : -1

/** How far up its arm is: 0 is lying beside its key, and 1 is on the paper. */
const risen = ({ state, steps }: Piece): number => {
  if (state !== "types") return 0
  if (steps < LIES) return 0
  if (steps < LIES + FLIES) return ((steps - LIES) / FLIES) ** 2
  if (steps < LIES + FLIES + STAYS) return 1
  return Math.max(0, 1 - (steps - LIES - FLIES - STAYS) / FALLS)
}

/** Where the hinge and the letter are, with the arm so far up. */
export const armOf = (piece: Piece, way: Direction, up: number) => {
  const turn = (up * Math.PI) / 2
  const hinge = { x: piece.homeX + way * ARM, y: piece.homeY - LETTER }
  return {
    hinge,
    letter: {
      x: hinge.x - way * cosOf(turn) * ARM,
      y: hinge.y - sinOf(turn) * ARM,
    },
  }
}

/** How far down the key is, from 0 to 1. */
const pressed = ({ state, steps }: Piece): number => {
  if (state !== "types") return 0
  const up = steps - LIES - FLIES - STAYS
  return Math.max(0, Math.min(1, steps / SINK_STEPS, 1 - up / FALLS))
}
const topOf = (piece: Piece) => piece.homeY - KEY_HIGH + pressed(piece) * SINKS

const boxOfKey = (piece: Piece): Box => ({
  left: piece.homeX - KEY_WIDTH / 2,
  right: piece.homeX + KEY_WIDTH / 2,
  top: topOf(piece),
  bottom: piece.homeY,
})

const press = (piece: Piece, run: Run) => {
  if (piece.state !== "") return
  piece.met = []
  setState(piece, "types")
  tell(run, piece, "sinks")
}

/**
 * A key of a typewriter that is as large as a room. Whoever comes down on it, or strikes
 * it, throws its letter up onto the paper, and into any foe that is in between.
 */
export const typeKey: FurnitureKind = {
  ledges(piece) {
    const { left, right, top } = boxOfKey(piece)
    return [{ left, right, y: top }]
  },
  boxes: (piece) => [boxOfKey(piece)],
  asks: (piece) => (piece.state === "" ? [boxOfKey(piece)] : []),
  struck: press,
  landed: press,
  step(piece, run) {
    if (piece.state !== "types") return
    const way = wayOf(piece, run)
    piece.turn = risen(piece)
    const { letter } = armOf(piece, way, piece.turn)
    if (piece.steps > LIES && piece.steps <= LIES + FLIES + 2) {
      const { x, y } = letter
      const box = {
        left: x - LETTER,
        right: x + LETTER,
        top: y - LETTER,
        bottom: y + LETTER,
      }
      bowlOver(piece, run, box, DAMAGE, () => way)
    }
    if (piece.steps === LIES + FLIES) tell(run, piece, "types", letter)
    if (piece.steps < LIES + FLIES + STAYS + FALLS) return
    piece.turn = 0
    setState(piece, "")
  },
}
