import { kneelsBy } from "@/src/sim/hidden/gestures"
import { goIn } from "@/src/sim/hidden/goIn"
import {
  boxOfLeadLamp,
  isLit,
  stepLamp,
  strikeLamp,
} from "@/src/sim/hidden/leadLamp"
import { isDressed } from "@/src/sim/hidden/nobody"
import { type FurnitureKind, KEEPS_QUIET, tell } from "./piece"

const WITHIN = 130
/** So long one has to look under it, to be sure. */
const LOOKS_STEPS = 34

/** The bed that the castle had when it was small. `spin` is how long one has looked. */
export const leadBed: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxOfLeadLamp(piece)],
  struck: strikeLamp,
  step(piece, run) {
    stepLamp(piece)
    const looks = isLit(piece) && kneelsBy(run, piece, WITHIN)
    piece.spin = looks ? piece.spin + 1 : 0
    if (piece.spin !== LOOKS_STEPS) return
    if (isDressed(run)) goIn(piece, run)
    else tell(run, piece, "empty")
  },
}
