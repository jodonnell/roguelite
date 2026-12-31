import { giveWards } from "@/src/sim/folk/boons"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

/** How large it is to each side of its middle, and how high that is over the floor. */
export const AUNT = { wide: 62, tall: 80, high: 192 }
/** So many blows it is off at first, and one more is the most that it bears. */
export const CROOKED = 2
/** How far one blow turns it. */
const TURNS_BY = 0.19
/** What cuts more than once in a swing still is one blow. */
const ONE_BLOW = 16
/** It has to hang still for so long. */
const RESTS = 45

/**
 * A portrait that hangs askew. `spin` is by how many blows, to the right if it is more
 * than 0: then its lower edge is at the left, and wants a push to the right.
 */
export const crookedAunt: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ state, x, y }) =>
    state === "content"
      ? []
      : [
          boxAround(
            { x, y: y - AUNT.high + AUNT.tall },
            AUNT.wide,
            2 * AUNT.tall,
          ),
        ],
  struck(piece, run, direction) {
    if (piece.state === "swings" && piece.steps < ONE_BLOW) return
    const middle = { x: piece.x, y: piece.y - AUNT.high }
    if (!isPeaceful(run)) {
      tell(run, piece, "rattles", middle)
      return
    }
    setState(piece, "swings")
    piece.spin -= direction
    if (Math.abs(piece.spin) > CROOKED) {
      // All the way round, and it comes to hang to the other side.
      piece.spin = -Math.sign(piece.spin) * CROOKED
      tell(run, piece, "tumbles", middle)
    } else tell(run, piece, piece.spin === 0 ? "straight" : "tilts", middle)
  },
  step(piece, run) {
    piece.turn += (piece.spin * TURNS_BY - piece.turn) * 0.16
    if (piece.state !== "swings" || piece.spin !== 0 || piece.steps < RESTS)
      return
    setState(piece, "content")
    const middle = { x: piece.x, y: piece.y - AUNT.high }
    tell(run, piece, "content", middle)
    giveWards(run, 1)
    answerOddment(run, piece, middle)
  },
}
