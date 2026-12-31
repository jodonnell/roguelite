import {
  boxOfLeadLamp,
  isLit,
  stepLamp,
  strikeLamp,
} from "@/src/sim/hidden/leadLamp"
import { wornIn } from "@/src/sim/hidden/nobody"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, KEEPS_QUIET, type Piece, tell } from "./piece"

/** How large the thing is, from its foot. */
const THING = { width: 130, height: 210 }

/** Whether the family has it by now. */
export const isTaken = (run: Run) => {
  const one = wornIn(run.part)
  return !!one && !!run.hidden.lore?.worn.includes(one)
}

const boxOfThing = ({ x, y }: Piece) => ({
  left: x - THING.width / 2,
  right: x + THING.width / 2,
  top: y - THING.height,
  bottom: y,
})

/** Something of Nobody's. It is no more than lead, unless a light falls on it. */
export const leftBehind: FurnitureKind = {
  asks: KEEPS_QUIET,
  // It is there first. Whoever reaches for it doesn't mean the lamp.
  boxes: (piece, run) =>
    isLit(piece) && !isTaken(run)
      ? [boxOfThing(piece), boxOfLeadLamp(piece)]
      : [boxOfLeadLamp(piece)],
  struck(piece, run, direction, which) {
    const one = wornIn(run.part)
    if (!one || isTaken(run) || !isLit(piece) || which > 0) {
      strikeLamp(piece, run, direction)
      return
    }
    run.hidden.lore?.worn.push(one)
    tell(run, piece, "taken")
  },
  step: stepLamp,
}
