import type { Run } from "@/src/sim/state"
import { isSwept } from "@/src/sim/sweep"

/*
 * When the hero dies the castle goes dark first, and the hero's own glass, which
 * `heroes/moves.ts` sees to, a little later.
 */

/** The steps of the ending in which the castle goes dark. */
const FROM = 6
const CASTLE_STEPS = 46
/** The light that the hero throws on the wall goes out with its glass. */
const HERO_FROM = 46
const HERO_STEPS = 40

/** So much stays while the first who falls is swept out. */
const SWEPT_LIGHT = 0.45

const part = (value: number, from: number, steps: number) =>
  Math.max(0, Math.min(1, (value - from) / steps))

export const NIGHTFALL = { from: FROM, steps: CASTLE_STEPS }

/** What is left of the light on all but the hero: 1 until it dies. */
export const castleLight = (run: Run): number => {
  if (run.ending !== "fallen") return 1
  const least = isSwept(run) ? SWEPT_LIGHT : 0
  return 1 - (1 - least) * part(run.endingSteps, FROM, CASTLE_STEPS)
}

/** What is left of the light of the hero. */
export const heroLight = ({ gone, ending, endingSteps }: Run): number =>
  ending === "fallen" && !isSwept({ gone, ending })
    ? 1 - part(endingSteps, HERO_FROM, HERO_STEPS)
    : 1
