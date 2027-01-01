import { holdersOf } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { foesNear, heroMiddle } from "./harm"

/** About as far as one sees. */
const NEAR = 900

/**
 * Whether somebody who is awake is near. What costs the hero something by the clock
 * does so only in a fight, or it would hurry whoever just looks around.
 */
export const isFighting = (run: Run): boolean => {
  const holders = holdersOf(run.rooms[run.at])
  return foesNear(run, heroMiddle(run), NEAR).some(
    (foe) => !foe.isAsleep && holders.includes(foe),
  )
}
