import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"

/*
 * What the rules are about to get, on branches of their own. It is looked for here
 * and nowhere else, and isn't there until they are merged. Then the rules' own types
 * tell of it, and this file can go.
 */

/** The weapon that the hero has found, or null for what it set out with. */
export const weaponOf = (run: Run): string | null =>
  (run as Run & { weapon?: string | null }).weapon ?? null

/** How many hits in a row the hero has had, for weapons that count them. */
export const streakOf = ({ hero }: Run): number =>
  (hero as Run["hero"] & { streak?: number }).streak ?? 0

/** Whether a swing can be held back, so that it is let go only later. */
export const canHoldBack = ({ hero, stats }: Run): boolean =>
  blowStats(hero, stats).chargeSteps > 0

/** What the hero sends out that hits by itself, and not with its weapon. */
const SENT: readonly string[] = ["china", "firefly", "soup", "spark"]
export const isSent = (look: string): boolean => SENT.includes(look)
