import { atan2Of, cosOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { kindOf } from "@/src/sim/stepFoes"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** From the lamp, how far its beam goes, and how wide it is to each side. */
export const BEAM_LONG = 62 * CELL
export const BEAM_WIDE = 0.1
const BEAM_STEPS = 330
/** It goes down over the deck and up again, twice. */
const HIGHEST = 0.02
const LOWEST = 0.37
const STUN_STEPS = 130
/** What is this heavy doesn't mind being dazzled. */
const STEADY_WEIGHT = 5
/** The middle of the lamp, over its foot. */
export const LAMP_HIGH = 56

/** The way that the beam points, downward from straight to the left. */
export const beamOf = ({ steps }: Piece) => {
  const round = (1 - cosOf((steps / BEAM_STEPS) * 4 * Math.PI)) / 2
  return HIGHEST + (LOWEST - HIGHEST) * round
}

const boxes = ({ x, y }: Piece): readonly Box[] => [
  { left: x - 60, right: x + 60, top: y - LAMP_HIGH - 60, bottom: y },
]

/** The lamp of a harbor without ships. A blow sends its beam over the deck. */
export const lighthouse: FurnitureKind = {
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    setState(piece, "shines")
    tell(run, piece, "shines", { x: piece.x, y: piece.y - LAMP_HIGH })
  },
  step(piece, run) {
    if (piece.state !== "shines") return
    if (piece.steps >= BEAM_STEPS) {
      setState(piece, "")
      return
    }
    const beam = beamOf(piece)
    for (const foe of run.rooms[run.at].foes) {
      const out = piece.x - foe.x
      const down = foe.y - foe.height / 2 - (piece.y - LAMP_HIGH)
      const isMet =
        out > 0 &&
        Math.hypot(out, down) < BEAM_LONG &&
        Math.abs(atan2Of(down, out) - beam) < BEAM_WIDE
      const { weight } = kindOf(foe.kind)
      if (!isMet || foe.stunSteps > 30 || weight >= STEADY_WEIGHT) continue
      foe.stunSteps = STUN_STEPS
      foe.isWarded = false
      setMood(foe, "idle")
      tell(run, piece, "dazzles", { x: foe.x, y: foe.y - foe.height / 2 })
    }
  },
}
