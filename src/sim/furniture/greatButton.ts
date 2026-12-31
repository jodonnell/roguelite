import { BUTTON } from "./greatThings"
import { type FurnitureKind, tell } from "./piece"

/** It does nothing at all, but to wonder about. It rings when one lands on it. */
export const greatButton: FurnitureKind = {
  ledges: ({ x, y }) => [
    {
      left: x - BUTTON.width / 2,
      right: x + BUTTON.width / 2,
      y: y - BUTTON.height,
    },
  ],
  landed(piece, run) {
    piece.trembles = 26
    tell(run, piece, "rings", run.hero)
  },
}
