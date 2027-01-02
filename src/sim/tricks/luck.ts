import { draw } from "@/src/sim/random"
import type { Blow } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"

/** Luck is counted in so many parts. */
const PARTS = 1000

/**
 * Whether this blow is one of those that hit twice as hard. That may be any of the hero's
 * own, as some heroes only have light ones: a stab, a sting, a small flame.
 */
export const isLucky = (run: Run, { kind }: Blow): boolean =>
  run.stats.luck > 0 &&
  kind !== "find" &&
  draw(run, PARTS) < run.stats.luck * PARTS
