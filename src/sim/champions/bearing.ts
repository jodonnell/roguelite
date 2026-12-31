import type { Foe } from "@/src/sim/foes/foe"
import { setMood } from "@/src/sim/foes/foe"
import { isHunter } from "@/src/sim/hunter/hunter"
import { kindOf } from "@/src/sim/stepFoes"
import {
  CHAMPION_STUN,
  CHAMPION_WEIGHT,
  isAtTrick,
  keepsItsMood,
} from "./champion"

/*
 * How foes bear what isn't a blow, such as the ring of a bell or a tug at a thread.
 * A champion bears it as it does blows: see `land` in `hurt.ts`.
 */

/** For how long a blow stops any other foe. */
const USUAL_STUN = 16

/** Lords, and the hunter, who has heard of every trick. */
export const bearsLikeLord = (foe: Foe): boolean =>
  !!kindOf(foe.kind).isBoss || isHunter(foe)

/** How hard it is to move. */
export const heftOf = ({ kind, reign }: Foe): number =>
  kindOf(kind).weight * (reign ? CHAMPION_WEIGHT : 1)

/** For how long a foe is stopped by what stops others for so many steps. */
export const stunOf = (foe: Foe, steps: number): number => {
  if (isAtTrick(foe)) return 0
  return foe.reign ? Math.ceil((steps * CHAMPION_STUN) / USUAL_STUN) : steps
}

/** Stops a foe for so long, and has it forget what it was about to do. */
export const daze = (foe: Foe, steps: number, mood: "idle" | "rest") => {
  if (isAtTrick(foe)) return
  foe.stunSteps = Math.max(foe.stunSteps, stunOf(foe, steps))
  if (!keepsItsMood(foe)) setMood(foe, mood)
}
