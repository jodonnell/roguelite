import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "./foe"

/*
 * When a lord lies open: it does nothing, and a blow does all that it ever does to it.
 * Each of them has a way of its own to get there, so each kind says it itself, and all
 * that is seen and heard of it goes by this alone. It changes nothing in a fight.
 */

/** In steps: what is left of it, and how long all of it is. */
export type Opening = Readonly<{
  left: number
  of: number
  /** It shuts as soon as it has lost so much more health, if it minds that. */
  most?: number
}>

/** Nothing is open for no time at all. */
export const opensFor = (
  left: number,
  of: number,
  most?: number,
): Opening | null =>
  left > 0 && of > 0
    ? { left, of, ...(most !== undefined && { most: Math.max(0, most) }) }
    : null

/** How a lord lies open now, or null if it doesn't. */
export const openingOf = (foe: Foe, run: Run): Opening | null =>
  foe.safeSteps > 0 || foe.health <= 0
    ? null
    : (kindOf(foe.kind).opening?.(foe, run) ?? null)

export const isOpen = (foe: Foe, run: Run): boolean => !!openingOf(foe, run)
