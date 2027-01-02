import type { Feller } from "@/src/sim/feller"
import { isHunter } from "@/src/sim/hunter/hunter"
import { kindOf } from "./kinds"

/*
 * In the first part each hit of a common foe takes less, as a family has next to nothing
 * there. Lords, champions and the hunter, traps and spikes take as much as ever, and so does
 * what is sent back at a foe.
 */

/** What is left of such a hit in the first part. */
const LEFT = 0.68

/** The part of its harm that a hit of a common foe still does in this part of the castle. */
export const lightnessIn = (part: number): number => (part === 0 ? LEFT : 1)

/** The same for a hit by any of those who can hit a hero. */
export const lightnessOf = (by: Feller | null, part: number): number => {
  if (by?.type !== "foe" || by.isChampion) return 1
  return kindOf(by.kind).isBoss || isHunter(by) ? 1 : lightnessIn(part)
}
