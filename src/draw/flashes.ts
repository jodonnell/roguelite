import type { Comfort } from "@/src/session/comfort"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

/** More flashes in a second than this can bring on a seizure. */
const MOST_IN_A_SECOND = 3
const APART = Math.ceil(STEPS_PER_SECOND / MOST_IN_A_SECOND)
/** What follows within these steps is seen as one flash. */
const TOGETHER = 3
/** So much is left of one that comes too soon: a glow, and no flash. */
const TOO_SOON = 0.25

export type Flashes = Readonly<{
  /** Called in each step, also while all stands still. */
  step: () => void
  /** How strong something large may flash now, from 0 to 1. This counts as one. */
  ask: () => number
}>

/**
 * Lets nothing large flash too often, wherever it is on the screen: all that
 * flashes asks the same one.
 */
export const createFlashes = (comfort: Pick<Comfort, "flashes">): Flashes => {
  let since = Infinity
  return {
    step() {
      since += 1
    },
    ask() {
      if (since >= APART) since = 0
      return comfort.flashes * (since < TOGETHER ? 1 : TOO_SOON)
    },
  }
}
