import type { Foe } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"

const HEAVY = 5

/** What stays where it is, so that she flies to it. A crown is as heavy as a boss. */
export const isHeavy = ({ kind, reign }: Foe) =>
  !!reign || kindOf(kind).weight >= HEAVY
