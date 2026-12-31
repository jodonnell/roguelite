import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import {
  type FurnitureKind,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** The beam is so far over the foot of the weight that hangs under the house. */
export const BEAM_UP = 7 * CELL
/** Whoever is out stands so far from the middle of the house. */
export const OUT = 5.6 * CELL
/** What each of them stands on, and what each holds up. */
export const PLANK = 2.4 * CELL
export const BROLLY = { half: 2.3 * CELL, high: 3 * CELL }
/** The house goes so far to each side: in there they can't be stood on. */
const HOUSE = 3 * CELL
/** The weight is a pine cone, on a chain. */
export const CONE = { half: 0.8 * CELL, high: 2.2 * CELL }
const TURN_STEPS = 44
const DAMAGE = 40

const smooth = (part: number) => part * part * (3 - 2 * part)

/** Where he is and where she is. `turn` is 0 when he is out, and 1 when she is. */
export const coupleOf = ({ homeX }: Piece, turn: number) => ({
  his: homeX + (turn - 1) * OUT,
  hers: homeX + turn * OUT,
})

const ledgesAt = (piece: Piece, x: number): Ledge[] => {
  if (Math.abs(x - piece.homeX) < HOUSE) return [NOWHERE, NOWHERE]
  const y = piece.homeY - BEAM_UP
  return [
    { left: x - PLANK, right: x + PLANK, y },
    { left: x - BROLLY.half, right: x + BROLLY.half, y: y - BROLLY.high },
  ]
}

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - CONE.half,
    right: homeX + CONE.half,
    top: homeY - CONE.high,
    bottom: homeY,
  },
]

/**
 * He comes out when it rains, and she when the sun shines. They are at the two ends of
 * one beam, so they never meet. A blow to the weight under the house turns the weather.
 */
export const weatherPair: FurnitureKind = {
  ledges(piece) {
    const { his, hers } = coupleOf(piece, piece.turn)
    return [...ledgesAt(piece, his), ...ledgesAt(piece, hers)]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    piece.spin = piece.turn < 0.5 ? 1 : 0
    setState(piece, "turns")
    tell(run, piece, "turns")
  },
  step(piece, run) {
    if (piece.state !== "turns") return
    const part = Math.min(1, piece.steps / TURN_STEPS)
    piece.turn = piece.spin === 1 ? smooth(part) : 1 - smooth(part)
    const { his, hers } = coupleOf(piece, piece.turn)
    const y = piece.homeY - BEAM_UP
    for (const x of [his, hers]) {
      const body: Box = {
        left: x - PLANK,
        right: x + PLANK,
        top: y - BROLLY.high,
        bottom: y + 0.4 * CELL,
      }
      for (const foe of run.rooms[run.at].foes) {
        if (foe.stunSteps > 0 || !overlaps(body, boxOf(foe))) continue
        hurtFoe(run, foe, DAMAGE, foe.x < piece.homeX ? -1 : 1)
      }
    }
    if (part < 1) return
    setState(piece, "")
    tell(run, piece, piece.spin === 1 ? "shines" : "rains")
  },
}
