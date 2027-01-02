import type { Feller } from "@/src/sim/feller"
import { isHunter } from "@/src/sim/hunter/hunter"
import { kindOf } from "./kinds"

/*
 * As no blow stops large foes any more, they strike far more often. So that a room takes
 * no more from a hero for that, each hit of a common foe takes less. Lords, champions and
 * the hunter, traps and spikes take as much as ever, and so does what is sent back at a foe.
 */

/** What is left of such a hit in the first part, and how much more in each behind it. */
const LEFT = 0.3
const MORE_EACH = 0.08

/** The part of its harm that a hit of a common foe still does in this part of the castle. */
export const lightnessIn = (part: number): number =>
  Math.min(1, LEFT + MORE_EACH * part)

/** The same for a hit by any of those who can hit a hero. */
export const lightnessOf = (by: Feller | null, part: number): number => {
  if (by?.type !== "foe" || by.isChampion) return 1
  return kindOf(by.kind).isBoss || isHunter(by) ? 1 : lightnessIn(part)
}
