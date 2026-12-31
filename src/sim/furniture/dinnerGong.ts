import type { Box, Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { isInSight } from "@/src/sim/sight"
import { begin, crush, isResting, spend, stagger, strikerAt } from "./fight"
import { type FurnitureKind, type Piece, setState } from "./piece"

/** Its disc: how large it is, and how high its middle hangs. */
export const GONG_RADIUS = 1.15 * CELL
export const GONG_HIGH = 1.85 * CELL
/** It swells for so long before it sounds. */
export const SWELL_STEPS = 32
const DAMAGE = 8
const STUN_STEPS = 16
/** They see stars for about as long as three or four blows take. */
const DAZED_STEPS = 150

const discOf = ({ x, y }: Piece): Box => ({
  left: x - GONG_RADIUS,
  right: x + GONG_RADIUS,
  top: y - GONG_HIGH - GONG_RADIUS,
  bottom: y - GONG_HIGH + GONG_RADIUS,
})

/** It calls everybody to dinner. All foes in sight see stars. */
export const dinnerGong: FurnitureKind = {
  boxes: (piece) => (piece.state === "" ? [discOf(piece)] : []),
  struck: begin,
  step(piece, run) {
    if (isResting(piece, run)) return
    if (piece.state === "" && strikerAt(run, discOf(piece))) begin(piece, run)
    if (piece.state !== "warns" || piece.steps < SWELL_STEPS) return
    setState(piece, "acts")
    // Some fall, so that it goes over those that were there.
    for (const foe of run.rooms[run.at].foes) {
      if (!isInSight(foe, run)) continue
      const away: Direction = foe.x < piece.x ? -1 : 1
      crush(piece, run, foe, DAMAGE, away)
      stagger(foe, STUN_STEPS, DAZED_STEPS)
    }
    run.events.push({
      type: "bong",
      x: piece.x,
      y: piece.y - GONG_HIGH,
    })
    spend(piece, run)
  },
}
