import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"

/**
 * Whose bars are shown. Those that have fallen keep theirs until the fight is over, but
 * whoever comes new has one at once, also right after another fight.
 */
export const barsFor = (
  shown: readonly FoeName[],
  here: readonly Pick<Foe, "kind">[],
): readonly FoeName[] =>
  here.length > shown.length || here.some(({ kind }) => !shown.includes(kind))
    ? here.map(({ kind }) => kind)
    : shown
