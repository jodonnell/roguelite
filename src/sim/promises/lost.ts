import { LORDS } from "@/src/sim/remembered"
import { avengerOf, isLost } from "@/src/sim/remembered"
import type { Ancestor } from "@/src/sim/legacy"
import type { Hat } from "@/src/sim/lucky/luck"
import type { FoeName } from "@/src/sim/foes"
import { kindOf } from "@/src/sim/stepFoes"

/* Whose hat is still in the castle, and who has a score to settle there. */

type Family = readonly Ancestor[]

export const hatOf = ({ name, hero }: Ancestor): Hat => ({ name, hero })

/** Who has brought the hat of this one home, if anybody has. */
export const fetcherOf = (family: Family, one: Ancestor): Ancestor | null =>
  family
    .slice(family.indexOf(one) + 1)
    .find(({ hats }) => hats?.includes(one.name)) ?? null

/** Those whose hats are out there, the last who went first. */
export const hatsOut = (family: Family): Ancestor[] =>
  family.filter((one) => isLost(one) && !fetcherOf(family, one)).toReversed()

const isSettled = (family: Family, one: Ancestor): boolean =>
  !!avengerOf(family, one) ||
  family
    .slice(family.indexOf(one) + 1)
    .some(
      ({ vow, hasKept, hatBack }) =>
        hatBack?.name === one.name ||
        (hasKept && vow?.kind === "score" && vow.of.name === one.name),
    )

/** Those whom a foe has felled that nobody has beaten for it, the last first. */
export const scoresOpen = (
  family: Family,
): { one: Ancestor; foe: FoeName; part: number }[] =>
  family.toReversed().flatMap((one) => {
    const { felledBy, part = 0 } = one
    if (!isLost(one) || felledBy?.type !== "foe") return []
    const { kind: foe } = felledBy
    // Where nobody is led to, nobody can promise to go.
    if (kindOf(foe).isSecret) return []
    if (foe === "vespergilt" || isSettled(family, one)) return []
    return [{ one, foe, part: LORDS[foe] ?? part }]
  })
