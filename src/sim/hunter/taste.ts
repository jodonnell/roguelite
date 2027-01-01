import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"

/*
 * Whoever walks in on the hunter before it is hungry has it after them at once. But it is
 * only curious: it takes one bite, and is off. That is a fright, and not the end.
 */

/** A taste takes no more than this part of the health that is left. */
const MOST = 0.5

const isBite = (by: Harm["by"]): boolean => {
  if (typeof by !== "object") return false
  if ("foe" in by) return by.foe.kind === "vespergilt"
  if (!("shot" in by)) return false
  const { thrower } = by.shot
  return thrower?.type === "foe" && thrower.kind === "vespergilt"
}

/** What is left of a hit that would take so much. */
export const softenTaste = (
  { hunter, hero }: Pick<Run, "hunter" | "hero">,
  by: Harm["by"],
  harm: number,
): number =>
  hunter?.isCurious && isBite(by) ? Math.min(harm, hero.health * MOST) : harm
