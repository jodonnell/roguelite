import { gainPane } from "@/src/sim/secrets/gain"
import { isOddment, secretOf } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState } from "./piece"

/** It is seen to come out before it can be taken. */
export const COMES_STEPS = 40
const TAKEN_WITHIN = 84

/** A pane of the great window, that a secret has kept. It isn't there before. */
export const keepsake: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "comes" && piece.steps >= COMES_STEPS) {
      setState(piece, "there")
    }
    if (piece.state !== "there" || run.ending) return
    const { hero } = run
    const away = Math.hypot(
      hero.x - piece.x,
      hero.y - hero.height / 2 - piece.y,
    )
    if (away > TAKEN_WITHIN) return
    setState(piece, "taken")
    const laid = secretOf(run, piece)
    if (laid && !isOddment(laid.kind)) gainPane(run, laid.kind, piece)
  },
}
