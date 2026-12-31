import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/** Whether a thief has taken its trick from a foe, and it hasn't got it back yet. */
export const isRobbed = ({ hero: { knack } }: Run, { id }: Foe): boolean =>
  knack?.of === "magpie" && (knack.robbed[id]?.steps ?? 0) > 0
