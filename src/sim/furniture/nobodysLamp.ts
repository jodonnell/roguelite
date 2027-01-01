import type { Box } from "@/src/sim/body"
import {
  BRIGHT_REACH,
  DIM_REACH,
  LAMP_REACH,
  nobodyIn,
} from "@/src/sim/foes/nobodyMind"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/*
 * The lamp under the bed. It runs along a rail, and later flies about: a blow sends it
 * the way that the hero looks. What it is up to is its `state`:
 *
 *   ""        it hangs on its rail
 *   "held"    a glove has it: `nobodyAttacks.ts` says where it is
 *   "loose"   it flies, or lies where it fell
 *   "inside"  he has swallowed it
 *   "free"    it is over, and it shines on all that there is
 */

const HALF = { width: 44, height: 56 }
/** So high over the floor it hangs. */
const HANGS = 172
/** There is room for a hero behind it on both sides, to send it back. */
const WALLS = { left: 320, right: 1600 }
/** What it keeps of its speed on the rail, and on the floor. */
export const RAIL_BRAKES = 0.962
const FLOOR_BRAKES = 0.93
const BOUNCES = 0.55
const PULL = 0.62
/** How a blow sends it off on its rail, and through the air. */
const RAIL_SPEED = 26
const FLIES = { x: 19, y: -11 }

export const boxOfLamp = ({ x, y }: Pick<Piece, "x" | "y">): Box => ({
  left: x - HALF.width,
  right: x + HALF.width,
  top: y - HALF.height,
  bottom: y + HALF.height,
})

/** How far it shines now. `turn` says how brightly he burns, from 0 to 1. */
export const reachOf = ({ state, turn }: Piece): number =>
  state === "inside"
    ? DIM_REACH + (BRIGHT_REACH - DIM_REACH) * turn
    : LAMP_REACH

const stopAtWalls = (piece: Piece) => {
  const { left, right } = WALLS
  if (piece.x > left && piece.x < right) return
  piece.x = Math.max(left, Math.min(right, piece.x))
  piece.vx *= -BOUNCES
}

export const nobodysLamp: FurnitureKind = {
  boxes: (piece) =>
    piece.state === "inside" || piece.state === "free"
      ? []
      : [boxOfLamp(piece)],
  struck(piece, run, direction) {
    if (piece.state === "") piece.vx = direction * RAIL_SPEED
    else {
      setState(piece, "loose")
      Object.assign(piece, { vx: direction * FLIES.x, vy: FLIES.y })
    }
    tell(run, piece, "rings")
  },
  step(piece, run) {
    if (!nobodyIn(run) && piece.state !== "free") setState(piece, "free")
    const { state, homeY } = piece
    if (state === "") {
      piece.y = homeY - HANGS
      if (piece.steps === 1) piece.wasY = piece.y
      piece.x += piece.vx
      piece.vx *= RAIL_BRAKES
      if (Math.abs(piece.vx) < 0.15) piece.vx = 0
      stopAtWalls(piece)
      // It leans back on its cord as it goes, and swings out.
      piece.spin += (-piece.vx * 0.022 - piece.turn) * 0.05 - piece.spin * 0.09
      piece.turn += piece.spin
    } else if (state === "loose") {
      piece.vy += PULL
      piece.x += piece.vx
      piece.y += piece.vy
      stopAtWalls(piece)
      // Its mark is on the floor.
      const lowest = homeY - HALF.height
      if (piece.y >= lowest) {
        piece.y = lowest
        piece.vy = piece.vy > 3 ? -piece.vy * BOUNCES : 0
        piece.vx *= FLOOR_BRAKES
      }
      piece.turn += piece.vx * 0.012
    }
  },
}
