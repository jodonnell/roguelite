import type { Foe } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"

const HEAVY = 5

/**
 * What stays where it is, so that she flies to it. A crown is as heavy as a boss, and
 * a picture hangs where it hangs.
 */
export const isHeavy = ({ kind, reign, heldSteps }: Foe) =>
  !!reign || heldSteps > 0 || kindOf(kind).weight >= HEAVY
