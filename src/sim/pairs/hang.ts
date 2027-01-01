import { type Foe, FOE_GRAVITY } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"

/** Whatever goes farther than a cell in one step gets into walls. */
const MOST_PULL = CELL / 2
const pull = (far: number) => Math.max(-MOST_PULL, Math.min(MOST_PULL, far))

/** It hangs right under who carries it. If it was left behind, it catches up. */
export const hangUnder = (load: Foe, carrier: Foe) => {
  load.vx = pull(carrier.x + carrier.vx - load.x)
  load.vy = pull(carrier.y + carrier.vy + load.height - load.y) - FOE_GRAVITY
}

/** Pulled any further aside, it would get through the wall that holds it back. */
export const isTorn = (load: Foe, carrier: Foe) =>
  Math.abs(load.x - carrier.x) > load.width / 2 ||
  Math.hypot(load.x - carrier.x, load.y - load.height - carrier.y) > CELL
