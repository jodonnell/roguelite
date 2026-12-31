import { goIn } from "@/src/sim/hidden/goIn"
import { boxAround } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, tell } from "./piece"

export const BASIN = { width: 216, height: 74 }

/** A basin that has no bottom. Whoever dives into it from above finds out what it has. */
export const deepBasin: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxAround(piece, BASIN.width / 2 - 14, BASIN.height)],
  struck(piece, run) {
    const surface = { x: piece.x, y: piece.y - BASIN.height }
    tell(run, piece, "splashes", surface)
    if (run.hero.move === "plunge") goIn(piece, run)
  },
}
