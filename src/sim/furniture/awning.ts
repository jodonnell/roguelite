import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Ledge, type Piece, tell } from "./piece"

/** It throws one up so fast: as high as the washing. */
const UP_SPEED = 30
/** What a fall costs, but never the last of it. */
const DAMAGE = 8
export const AWNING_HIGH = 46

const topOf = ({ homeX, homeY, length }: Piece): Ledge => ({
  left: homeX - (length * CELL) / 2,
  right: homeX + (length * CELL) / 2,
  y: homeY - AWNING_HIGH,
})

/** It leaves a bruise, and neither stops nor fells anybody. */
const bruise = ({ hero, stats, events }: Run) => {
  const damage = Math.min(hero.health - 1, DAMAGE * stats.harm * stats.tender)
  if (damage <= 0) return
  hero.health -= damage
  events.push({ type: "heroHurt", x: hero.x, y: hero.y, damage })
}

/** Hangs under a gap between two roofs, and throws back up who falls into it. */
export const awning: FurnitureKind = {
  ledges: (piece) => [topOf(piece)],
  landed(piece, run) {
    const { hero } = run
    bruise(run)
    Object.assign(hero, { vy: -UP_SPEED, isGrounded: false, isJumping: false })
    piece.trembles = 26
    tell(run, piece, "throws", { x: hero.x, y: hero.y })
  },
}
