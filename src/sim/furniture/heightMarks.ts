import { giveBoon } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

/** The highest mark. A basic jump gets a head there, if it is held. */
export const TALLEST = 126 + 3 * CELL
/** So near to the post, one is measured. */
const MEASURED_WITHIN = 58
/** It takes this much more to be worth another line. */
const MORE = 8
const GROWS_BY = 8

/**
 * A post with the heights of the children. `turn` is how high the hero got by now, and
 * `spin` is 1 for who stood at it: nobody grows by jumping past.
 */
export const heightMarks: FurnitureKind = {
  step(piece, run) {
    const { hero } = run
    if (piece.state === "grown" || !isPeaceful(run)) return
    const isAtPost = Math.abs(hero.x - piece.x) <= MEASURED_WITHIN
    if (hero.isGrounded || !isAtPost) {
      piece.spin = isAtPost ? 1 : 0
      return
    }
    const high = piece.y - hero.y + hero.height
    if (high < piece.turn + MORE || high > TALLEST + 4 * CELL) return
    if (high >= TALLEST && piece.spin === 1) {
      piece.turn = TALLEST
      setState(piece, "grown")
      const at = { x: piece.x, y: piece.y - TALLEST }
      tell(run, piece, "grown", at)
      const value = giveBoon(run, { stat: "health", plus: GROWS_BY })
      run.events.push({ type: "cake", value, x: hero.x, y: hero.y - 90 })
      answerOddment(run, piece, at)
      return
    }
    // The chalk is put down where it turns to fall.
    if (hero.vy < 0) return
    piece.turn = Math.min(high, TALLEST - MORE)
    tell(run, piece, "chalks", { x: piece.x, y: piece.y - high })
  },
}
