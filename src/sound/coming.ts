import { foes } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { Screen } from "@/src/session/game"
import type { Run } from "@/src/sim/state"

/*
 * What the rules are about to get, on branches of their own. It is looked for here
 * and nowhere else, and isn't there until they are merged. Then the rules' own types
 * tell of it, and this file can go.
 */

/** How often the boss that is here has cracked further. */
export const cracksIn = ({ rooms, at }: Run): number =>
  Math.max(
    0,
    ...rooms[at].foes.map(
      (foe) => (foe as Foe & { cracks?: number }).cracks ?? 0,
    ),
  )

/** The weapon that the hero has found, or null for what it set out with. */
export const weaponOf = (run: Run): string | null =>
  (run as Run & { weapon?: string | null }).weapon ?? null

/** How many hits in a row the hero has had, for weapons that count them. */
export const streakOf = ({ hero }: Run): number =>
  (hero as Run["hero"] & { streak?: number }).streak ?? 0

/** Whether a swing can be held back, so that it is let go only later. */
export const canHoldBack = ({ stats }: Run): boolean =>
  ((stats as Run["stats"] & { chargeSteps?: number }).chargeSteps ?? 0) > 0

/** What the hero sends out that hits by itself, and not with its weapon. */
const SENT: readonly string[] = ["firefly", "soup"]
export const isSent = (look: string): boolean => SENT.includes(look)

/** Whether the page is the title, which the game will begin with. */
export const isTitle = (name: string): boolean => name === "title"

/** Whether the light has come to the family's window, or null without a light. */
export const hasLightIn = (screen: Screen): boolean | null =>
  "hasLight" in screen ? !!screen.hasLight : null

/** How often the page has refused a purchase, or null if it doesn't count. */
export const refusalsIn = (screen: Screen): number | null =>
  "refusals" in screen ? Number(screen.refusals) : null

/** Whether a boss comes down from the ceiling, and does it now. */
export const fallsIn = ({ kind }: Foe): boolean => "fallsIn" in foes[kind]
export const isFallingIn = (foe: Foe): boolean =>
  fallsIn(foe) && foe.attack === "" && foe.mood === "idle"
