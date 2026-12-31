import { CELL } from "@/src/sim/grid"
import { spillCake, spillGold } from "@/src/sim/loot"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How far its petals go. */
export const ROSE_RADIUS = 4 * CELL
const WAIT_STEPS = 24
const OPEN_STEPS = 80
const GOLD = 36

/** How far it is open, from 0 to 1. */
export const openness = ({ state, steps }: Piece) =>
  state === "open" ? 1 : state === "opens" ? Math.min(1, steps / OPEN_STEPS) : 0

/** The great flower. It opens when all buds have, with what fell into it over the years. */
export const rose: FurnitureKind = {
  ledges: (piece) =>
    piece.state === "open"
      ? [
          {
            left: piece.x - ROSE_RADIUS * 0.8,
            right: piece.x + ROSE_RADIUS * 0.8,
            y: piece.y,
          },
        ]
      : [NOWHERE],
  step(piece, run) {
    const { pieces } = run.rooms[run.at]
    if (piece.state === "") {
      const buds = pieces.filter(({ kind }) => kind === "bud")
      if (buds.every(({ state }) => state === "open")) setState(piece, "waits")
    } else if (piece.state === "waits" && piece.steps > WAIT_STEPS) {
      setState(piece, "opens")
      tell(run, piece, "opens")
    } else if (piece.state === "opens" && piece.steps >= OPEN_STEPS) {
      setState(piece, "open")
      tell(run, piece, "spills")
      spillGold(run, GOLD, piece.x, piece.y - CELL / 2)
      spillCake(run, piece.x, piece.y - CELL / 2)
    }
  },
}
