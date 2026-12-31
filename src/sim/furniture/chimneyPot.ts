import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { bowlOver } from "./fight"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const POT_HALF = 0.95 * CELL
export const POT_HIGH = 2.1 * CELL
/** What comes out of it goes so far up, and so far to each side. */
export const SOOT = { half: 1.4 * CELL, high: 4.6 * CELL }
export const SWELL_STEPS = 30
export const PUFF_STEPS = 24
export const CHOKE_STEPS = SWELL_STEPS + PUFF_STEPS + 40
const DAMAGE = 36

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - POT_HALF,
    right: homeX + POT_HALF,
    top: homeY - POT_HIGH,
    bottom: homeY,
  },
]

/**
 * A pot on a roof. All of them end in the same flue: so whoever strikes one stops it up,
 * and it coughs out of all the others.
 */
export const chimneyPot: FurnitureKind = {
  ledges: ({ homeX, homeY }) => [
    {
      left: homeX - POT_HALF,
      right: homeX + POT_HALF,
      y: homeY - POT_HIGH,
    },
  ],
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    const all = run.rooms[run.at].pieces.filter(
      ({ kind }) => kind === piece.kind,
    )
    if (all.some(({ state }) => state !== "")) return
    for (const one of all) {
      one.met = []
      setState(one, one === piece ? "chokes" : "swells")
      tell(run, one, one.state)
    }
  },
  step(piece, run) {
    const { state, steps, homeX, homeY } = piece
    if (state === "chokes" && steps >= CHOKE_STEPS) setState(piece, "")
    if (state === "swells" && steps >= SWELL_STEPS) {
      setState(piece, "puffs")
      tell(run, piece, "puffs")
    }
    if (state !== "puffs") return
    const top = homeY - POT_HIGH
    const soot = {
      left: homeX - SOOT.half,
      right: homeX + SOOT.half,
      top: top - SOOT.high * Math.min(1, steps / 8),
      bottom: top,
    }
    bowlOver(piece, run, soot, DAMAGE, ({ x }) => (x < homeX ? -1 : 1))
    if (steps >= PUFF_STEPS) setState(piece, "")
  },
}
