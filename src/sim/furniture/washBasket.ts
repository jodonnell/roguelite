import type { Box } from "@/src/sim/body"
import type { FurnitureKind, Piece } from "./piece"

export const BASKET = { width: 170, height: 96 }

/** What it takes up, with the rope over it. */
const boxOf = ({ x, y }: Piece): Box => ({
  left: x - BASKET.width / 2,
  right: x + BASKET.width / 2,
  top: y - 2 * BASKET.height,
  bottom: y,
})

/**
 * The basket that takes the washing home, and whoever sits in it. What it does is in
 * `homeward.ts`. No blow does anything to it.
 */
export const washBasket: FurnitureKind = {
  boxes: (piece) => [boxOf(piece)],
}
