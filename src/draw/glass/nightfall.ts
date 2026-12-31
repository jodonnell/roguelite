import type { Run } from "@/src/sim/state"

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

const part = (value: number, from: number, steps: number) =>
  Math.max(0, Math.min(1, (value - from) / steps))

export const NIGHTFALL = { from: FROM, steps: CASTLE_STEPS }

/** What is left of the light on all but the hero: 1 until it dies. */
export const castleLight = ({ ending, endingSteps }: Run): number =>
  ending === "fallen" ? 1 - part(endingSteps, FROM, CASTLE_STEPS) : 1

/** What is left of the light of the hero. */
export const heroLight = ({ ending, endingSteps }: Run): number =>
  ending === "fallen" ? 1 - part(endingSteps, HERO_FROM, HERO_STEPS) : 1
