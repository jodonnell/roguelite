import type { Box } from "@/src/sim/body"
import { dropFrom, standsOn } from "@/src/sim/foes/bridegoneFalls"
import { CELL } from "@/src/sim/grid"
import type { FurnitureKind, Piece } from "./piece"

export const FLUE = { half: 0.95 * CELL, high: 0.95 * CELL }

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - FLUE.half,
    right: homeX + FLUE.half,
    top: homeY - FLUE.high,
    bottom: homeY,
  },
]

/**
 * A chimney on the roofs of the Bridegone, who leaps down from it at the hero. Whoever
 * strikes it while he is up there brings him down.
 */
export const flue: FurnitureKind = {
  boxes,
  asks: (piece, run) => (standsOn(run, piece) ? boxes(piece) : []),
  struck: (piece, run) => dropFrom(run, piece),
}
