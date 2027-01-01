import {
  boxAround,
  isPeaceful,
  partsOf,
  secretOf,
  solve,
} from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

export const URN = { width: 66, height: 84 }
/** For so long they keep their lids shut when it was the wrong one. */
const SULKS_STEPS = 420

/** One of three pots, of which one has something in it. */
export const urn: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "" ? [boxAround(piece, URN.width / 2, URN.height)] : [],
  struck(piece, run) {
    const laid = secretOf(run, piece)
    if (!laid) return
    const lid = { x: piece.x, y: piece.y - URN.height }
    // Nobody has chosen it in a fight.
    if (!isPeaceful(run)) {
      tell(run, piece, "sneezes", lid)
      return
    }
    const all = partsOf(run, laid)
    const isRight = all.indexOf(piece) === laid.answer
    for (const one of all) setState(one, isRight ? "rests" : "sulks")
    setState(piece, isRight ? "open" : "sneezes")
    tell(run, piece, isRight ? "opens" : "sneezes", lid)
    if (isRight) solve(run, laid)
  },
  step(piece) {
    const isShut = piece.state === "sulks" || piece.state === "sneezes"
    if (isShut && piece.steps >= SULKS_STEPS) setState(piece, "")
  },
}
