import { giveBoon } from "@/src/sim/folk/boons"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

/** The large star is so far to one side, and the small one to the other, that of `vx`. */
export const PRINT = { star: 120, high: 210, note: 132 }
const WITHIN = 46
/** So long it takes to read it. `spin` is how long somebody has by now. */
export const READS_STEPS = 50
const GROWS_BY = 6

/** A star as in a book, and what it says at the foot of the page. */
export const smallPrint: FurnitureKind = {
  step(piece, run) {
    if (piece.state !== "") return
    const { hero } = run
    const x = piece.x + piece.vx * PRINT.note
    const isReading =
      isPeaceful(run) &&
      hero.isGrounded &&
      hero.move === "free" &&
      Math.abs(hero.vx) < 0.5 &&
      Math.abs(hero.x - x) < WITHIN &&
      Math.abs(hero.y - piece.y) < 2
    if (isReading && piece.spin === 0)
      tell(run, piece, "mumbles", { x, y: piece.y - 30 })
    piece.spin = isReading ? piece.spin + 1 : 0
    if (piece.spin < READS_STEPS) return
    setState(piece, "read")
    const value = giveBoon(run, { stat: "health", plus: GROWS_BY })
    run.events.push({ type: "cake", value, x: hero.x, y: hero.y - 90 })
    tell(run, piece, "found", { x, y: piece.y - 40 })
  },
}
