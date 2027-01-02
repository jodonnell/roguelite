import type { Foe } from "@/src/sim/foes/foe"
import { daze } from "@/src/sim/pairs/pair"
import type { Run } from "@/src/sim/state"
import { DAZED } from "./champion"

/** While it sees stars, a champion takes so much more of each blow. */
export const SOFTNESS = 1.6

/**
 * The answer to what a champion does has been found: its trick is over, and for so
 * many steps it can be hit in peace.
 */
export const dazeLord = (run: Run, foe: Foe, steps: number) => {
  daze(foe, steps)
  Object.assign(foe, { attack: DAZED, vx: 0, vy: 0 })
  if (foe.reign) foe.reign.beat = 0
  const { x, y, height, kind } = foe
  run.events.push({ type: "feat", kind, what: "dazed", x, y: y - height })
}

export const softWhenDazed = ({ dazedSteps }: Foe) =>
  dazedSteps > 0 ? SOFTNESS : 1
