import { goIn } from "@/src/sim/hidden/goIn"
import { type FurnitureKind, isOn, type Ledge, type Piece, tell } from "./piece"

export const BED = { width: 236, height: 62 }
/** It takes so many steps of doing nothing at all to sink into it. */
const SINKS_STEPS = 110
/** How far one is in before it closes. */
export const SINKS_BY = 26

const topOf = ({ x, y, turn }: Piece): Ledge => ({
  left: x - BED.width / 2,
  right: x + BED.width / 2,
  y: y - BED.height + turn * SINKS_BY,
})

/**
 * A bed that somebody has just got out of, or is still in: its quilt breathes. Who
 * stands on it and does nothing sinks in. `turn` is how far, from 0 to 1.
 */
export const warmBed: FurnitureKind = {
  ledges: (piece) => [topOf(piece)],
  landed: (piece, run) => tell(run, piece, "creaks", run.hero),
  step(piece, run) {
    const { hero } = run
    const isStill =
      isOn(run, topOf(piece)) &&
      hero.move === "free" &&
      Math.abs(hero.vx) < 0.5 &&
      !Object.values(hero.held).some(Boolean)
    const by = isStill ? 1 / SINKS_STEPS : -4 / SINKS_STEPS
    piece.turn = Math.max(0, Math.min(1, piece.turn + by))
    if (piece.turn >= 1) goIn(piece, run)
  },
}
