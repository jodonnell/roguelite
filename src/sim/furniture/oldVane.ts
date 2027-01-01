import { cosOf } from "@/src/sim/angles"
import { smooth } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { bowlOver } from "./fight"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** Its arms are so far over its foot, and so long. */
export const VANE_HIGH = 2.4 * CELL
export const VANE_HALF = 5 * CELL
export const POST_HALF = 0.55 * CELL
export const SPIN_STEPS = 74
/** An odd number of half turns, so that it points the other way in the end. */
const HALF_TURNS = 5
/** What hangs from its arms sweeps so far down. */
export const FRINGE = 1.7 * CELL
const DAMAGE = 38

const post = ({ homeX, homeY }: Piece): Box => ({
  left: homeX - POST_HALF,
  right: homeX + POST_HALF,
  top: homeY - VANE_HIGH,
  bottom: homeY,
})

/**
 * A vane that has rusted fast, with the wind of a hundred years still in it. A blow to
 * its post lets that go: it spins, and sweeps the roof as far as its arms are long.
 */
export const oldVane: FurnitureKind = {
  ledges: ({ homeX, homeY, state }) => [
    state === ""
      ? {
          left: homeX - VANE_HALF,
          right: homeX + VANE_HALF,
          y: homeY - VANE_HIGH,
        }
      : NOWHERE,
  ],
  boxes: (piece) => [post(piece)],
  asks: (piece) => (piece.state === "" ? [post(piece)] : []),
  struck(piece, run, direction) {
    if (piece.state !== "") return
    piece.met = []
    piece.vx = direction
    piece.spin = piece.turn
    setState(piece, "spins")
    tell(run, piece, "spins")
  },
  step(piece, run) {
    if (piece.state !== "spins") return
    const { homeX, homeY } = piece
    const part = smooth(Math.min(1, piece.steps / SPIN_STEPS))
    piece.turn = piece.spin + piece.vx * part * HALF_TURNS * Math.PI
    // From the side, its arms are as long as they are turned to the eye.
    const wide = Math.max(POST_HALF, Math.abs(cosOf(piece.turn)) * VANE_HALF)
    const box = {
      left: homeX - wide,
      right: homeX + wide,
      top: homeY - VANE_HIGH - CELL,
      bottom: homeY - VANE_HIGH + FRINGE,
    }
    bowlOver(piece, run, box, DAMAGE, ({ x }) => (x < homeX ? -1 : 1))
    if (part < 1) return
    // Half turns more or less are all the same to it.
    piece.turn = cosOf(piece.turn) < 0 ? Math.PI : 0
    setState(piece, "")
    tell(run, piece, "sticks")
  },
}
