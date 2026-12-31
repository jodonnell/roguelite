import type { Box, Direction } from "@/src/sim/body"
import { type Piece, setState, tell } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"

/*
 * A small lamp that hangs beside something that is only lead. A blow sends it over
 * there, and for as long as its light falls on the thing, that is glass and is really
 * there. `turn` is how far over it is, from 0 to 1.
 */

/** Where it hangs, from the foot of the thing. */
const HANGS = { aside: 118, up: 124 }
/** It swings up over the thing, so as not to be in its own light. */
const RISES = 112
const HALF = { width: 34, height: 46 }
const SWINGS_STEPS = 22
/** So long it stays there. It is enough to kneel down, and not to go and have tea. */
const STAYS_STEPS = 260

export const lampOf = ({ x, y, turn }: Pick<Piece, "x" | "y" | "turn">) => ({
  x: x + HANGS.aside * (1 - turn),
  y: y - HANGS.up - RISES * turn * turn,
})

export const boxOfLeadLamp = (piece: Piece): Box => {
  const { x, y } = lampOf(piece)
  return {
    left: x - HALF.width,
    right: x + HALF.width,
    top: y - HALF.height,
    bottom: y + HALF.height,
  }
}

/** It burns for families who have woken the castle, and for nobody else. */
export const burns = ({ hidden }: Run) => !!hidden.lore?.hasWon

export const isLit = ({ turn }: Piece) => turn > 0.6

export const strikeLamp = (piece: Piece, run: Run, direction: Direction) => {
  if (!burns(run)) {
    tell(run, piece, "cold", lampOf(piece))
    return
  }
  tell(run, piece, "rings", lampOf(piece))
  // The thing is on its left.
  if (direction < 0) setState(piece, "over")
}

export const stepLamp = (piece: Piece) => {
  const isOver = piece.state === "over" && piece.steps < STAYS_STEPS
  const to = piece.turn + (isOver ? 1 : -1) / SWINGS_STEPS
  piece.turn = Math.max(0, Math.min(1, to))
}
