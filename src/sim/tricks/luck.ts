import { draw } from "@/src/sim/random"
import type { Blow } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"

/** Luck is counted in so many parts. */
const PARTS = 1000

/** Whether this blow is one of those that hit twice as hard. A pinprick never is. */
export const isLucky = (run: Run, { kind, isLight }: Blow): boolean =>
  run.stats.luck > 0 &&
  kind !== "find" &&
  !isLight &&
  draw(run, PARTS) < run.stats.luck * PARTS
