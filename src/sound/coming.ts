import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/*
 * What the rules are about to get, on branches of their own. It is looked for here
 * and nowhere else, and isn't there until they are merged. Then the rules' own types
 * tell of it, and this file can go.
 */

/** How often the boss that is here has cracked further. */
export const cracksIn = ({ rooms, at }: Run): number =>
  Math.max(
    0,
    ...rooms[at].foes.map(
      (foe) => (foe as Foe & { cracks?: number }).cracks ?? 0,
    ),
  )
