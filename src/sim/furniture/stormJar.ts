import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const JAR_WIDTH = 5 * CELL
export const JAR_HEIGHT = 7 * CELL
export const JAR_LID = 3.6 * CELL
const BLOWS = 6
const GOLD = 5

const boxes = ({ x, y }: Piece): readonly Box[] => [
  {
    left: x - JAR_WIDTH / 2,
    right: x + JAR_WIDTH / 2,
    top: y - JAR_HEIGHT + 1,
    bottom: y,
  },
]

/** A thunderstorm that was put up like plums. It rains coins until it has cleared up. */
export const stormJar: FurnitureKind = {
  ledges: ({ x, y }) => [
    { left: x - JAR_LID / 2, right: x + JAR_LID / 2, y: y - JAR_HEIGHT },
  ],
  boxes,
  asks: (piece) => (piece.state !== "clear" ? boxes(piece) : []),
  struck(piece, run, direction) {
    const at = { x: piece.x, y: piece.y - JAR_HEIGHT / 2 }
    piece.spin = direction
    if (piece.state === "clear") {
      tell(run, piece, "chimes", at)
      return
    }
    piece.steps = 0
    tell(run, piece, "thunder", at)
    spillGold(run, GOLD, piece.x, piece.y - JAR_HEIGHT - CELL / 2)
    if (piece.hits < BLOWS) return
    setState(piece, "clear")
    tell(run, piece, "clears", at)
  },
}
