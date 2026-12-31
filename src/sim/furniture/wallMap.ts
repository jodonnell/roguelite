import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type FurnitureKind, setState, tell } from "./piece"

/** It hangs right under the hatch, so that nobody falls past it. */
const NEAR = 1.6 * CELL
const HIGH = 2.4 * CELL

/** The map of the castle. Whoever walks by it has it. */
export const wallMap: FurnitureKind = {
  step(piece, run) {
    const { x, y } = piece
    const box = { left: x - NEAR, right: x + NEAR, top: y - HIGH, bottom: y }
    if (piece.state !== "" || !overlaps(boxOf(run.hero), box)) return
    setState(piece, "taken")
    run.hasMap = true
    tell(run, piece, "taken")
  },
}
