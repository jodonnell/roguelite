import type { Foe } from "@/src/sim/foes/foe"
import { isLord } from "@/src/sim/lords"
import type { Hat } from "@/src/sim/lucky/luck"

/** One that wears no crown is tougher than others of its kind, and as tough as this. */
const TOUGHER = 2
const LEAST_HEALTH = 70

/** Puts the hat on it of whom it has felled, by which it can be told from all others. */
export const putHatOn = (foe: Foe, hat: Hat): Foe => {
  foe.hat = hat
  if (!foe.reign && !isLord(foe.kind))
    foe.health = Math.max(LEAST_HEALTH, foe.health * TOUGHER)
  return foe
}
