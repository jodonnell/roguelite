import { type FurnitureKind, tell } from "./piece"

/** Osbert himself. He looks at whoever is there, and can't believe it. */
export const osbert: FurnitureKind = {
  step(piece, run) {
    piece.vx = run.hero.x < piece.x ? -1 : 1
    if (piece.steps === 40) tell(run, piece, "greets")
  },
}
