import { spillGold } from "@/src/sim/loot"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

export const JAR = { width: 64, height: 80 }
/** The lamp hangs this far to one side of it: `vx` says to which. */
export const LAMP = { aside: 168, high: 196 }
/** One may be by chance, and the next as well. */
const BLOWS = 3
const GOLD = 28
/** Whoever has heard it clink strikes again by then. */
const FORGETS = 240

/** A jar that nobody sees, but for its shadow. */
export const shadowJar: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "" ? [boxAround(piece, JAR.width / 2, JAR.height)] : [],
  struck(piece, run) {
    const middle = { x: piece.x, y: piece.y - JAR.height / 2 }
    // What hit it in a fight wasn't meant for it.
    if (!isPeaceful(run)) piece.hits = 0
    if (piece.hits < BLOWS) {
      piece.steps = 0
      tell(run, piece, "clinks", middle)
      return
    }
    setState(piece, "broken")
    tell(run, piece, "breaks", middle)
    spillGold(run, GOLD, middle.x, middle.y)
    answerOddment(run, piece, middle)
  },
  step(piece) {
    if (piece.hits > 0 && piece.steps >= FORGETS) piece.hits = 0
  },
}
