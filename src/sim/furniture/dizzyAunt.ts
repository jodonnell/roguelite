import { giveWards } from "@/src/sim/folk/boons"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

/** How large it is to each side of its middle, and how high that is over the floor. */
export const AUNT = { wide: 62, tall: 80, high: 192 }
/** Each blow turns it by one of these. */
export const QUARTERS = 4
/** So many it is off at first: it hangs on its head. */
export const UPENDED = QUARTERS / 2
const QUARTER = (Math.PI * 2) / QUARTERS
/** What cuts more than once in a swing still is one blow. */
const ONE_BLOW = 16
/** It has to hang still for so long. */
const RESTS = 45

/**
 * A portrait that somebody hung on its head. `spin` is by how many quarters it is off,
 * to the right if it is more than 0.
 */
export const dizzyAunt: FurnitureKind = {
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
    if (Math.abs(piece.spin) > UPENDED) {
      // It is nearer the other way round, though it is still on its way there.
      const round = Math.sign(piece.spin)
      piece.spin -= round * QUARTERS
      piece.turn -= round * Math.PI * 2
      piece.wasTurn -= round * Math.PI * 2
    }
    tell(run, piece, piece.spin === 0 ? "straight" : "turns", middle)
  },
  step(piece, run) {
    piece.turn += (piece.spin * QUARTER - piece.turn) * 0.16
    if (piece.state !== "swings" || piece.spin !== 0 || piece.steps < RESTS)
      return
    setState(piece, "content")
    const middle = { x: piece.x, y: piece.y - AUNT.high }
    tell(run, piece, "content", middle)
    giveWards(run, 1)
    answerOddment(run, piece, middle)
  },
}
