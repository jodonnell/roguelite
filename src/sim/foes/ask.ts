import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What a boss asks of the hero is met before in small. From the middle of a castle on,
 * some foes do so with every other attack, beginning with the first: a gust along the
 * floor that has to be jumped, or a ball that can be hit back. They wind up for longer.
 */

/** The name of such an attack. */
export const ASK = "ask"
/** Foes that are at least so bold do it: see `climb.ts`. */
const FROM = 0.5
/** So much longer it warns of that. */
const MORE_WINDUP = 14

/** To be called in a wind-up: chooses in its first step, and tells how long it lasts. */
export const windupOf = (
  foe: Foe,
  run: Run,
  steps: number,
  isGood = true,
): number => {
  // A champion has a trick of its own.
  if (foe.reign) return steps
  if (foe.moodSteps === 1) {
    const isBold = run.rooms[run.at].boldness >= FROM
    foe.turns += 1
    foe.attack = isBold && isGood && foe.turns % 2 === 1 ? ASK : ""
  }
  return foe.attack === ASK ? steps + MORE_WINDUP : steps
}
