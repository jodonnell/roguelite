import type { GameEvent } from "@/src/sim/events"

/** A blow of this much is hardly one, and one of so much more is as hard as they get. */
const WEAK = 4
const MIGHTY = 24
/** A lucky blow is harder than it is. */
const CRIT = 0.3

/** How hard the blow was that felled this foe, from 0 to 1. */
export const lastBlow = (
  events: readonly GameEvent[],
  fall: Readonly<{ x: number; y: number }>,
): number => {
  const hit = events.findLast(
    ({ type, x, y }) => type === "foeHit" && x === fall.x && y === fall.y,
  )
  if (hit?.type !== "foeHit") return 0
  const force = (hit.damage - WEAK) / MIGHTY + (hit.isCrit ? CRIT : 0)
  return Math.max(0, Math.min(1, force))
}
