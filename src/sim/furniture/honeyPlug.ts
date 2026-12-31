import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillCake, spillGold } from "@/src/sim/loot"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const PLUG = 1.1 * CELL
const BLOWS = 3
const RUNS_STEPS = 260
const GOLD = 14

const boxes = ({ x, y }: Piece): readonly Box[] => [
  { left: x - PLUG / 2, right: x + PLUG / 2, top: y - PLUG, bottom: y },
]

/** A plug of wax in a comb. Once it is out honey runs, with all that was kept in it. */
export const honeyPlug: FurnitureKind = {
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    if (piece.hits < BLOWS) {
      tell(run, piece, "cracks")
      return
    }
    setState(piece, "runs")
    tell(run, piece, "runs")
    spillCake(run, piece.x, piece.y)
    spillGold(run, GOLD, piece.x, piece.y)
  },
  step(piece) {
    if (piece.state === "runs" && piece.steps >= RUNS_STEPS) {
      setState(piece, "dry")
    }
  },
}
