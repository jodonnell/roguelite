import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import type { Hat } from "@/src/sim/lucky/luck"

/** One that wears no crown is tougher than others of its kind, and as tough as this. */
const TOUGHER = 2
const LEAST_HEALTH = 70

export const isLord = (kind: FoeName): boolean =>
  !!(foes[kind] as FoeKind).isBoss

/** Puts the hat on it of whom it has felled, by which it can be told from all others. */
export const putHatOn = (foe: Foe, hat: Hat): Foe => {
  foe.hat = hat
  if (!foe.reign && !isLord(foe.kind))
    foe.health = Math.max(LEAST_HEALTH, foe.health * TOUGHER)
  return foe
}
