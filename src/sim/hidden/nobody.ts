import type { Run } from "@/src/sim/state"
import type { Worn } from "./lore"

/*
 * What there is of Nobody in the castle: what he wears, a piece in each of three parts,
 * and the bed that he is under. `lay.ts` puts them there.
 */

export const WORN = ["hat", "coat", "gloves"] as const satisfies readonly Worn[]
export const partOf = (one: Worn) => WORN.indexOf(one)
export const wornIn = (part: number): Worn | undefined => WORN[part]

/** The last part, where all is written that somebody would rather not think of. */
export const BED_PART = 4
export const UNDER_BED = "underTheBed"

/** Whether he can be seen in company. */
export const isDressed = ({ hidden }: Run) =>
  WORN.every((one) => hidden.lore?.worn.includes(one))
