import type { Run } from "@/src/sim/state"
import { heroLooks } from "../heroes"
import { weaponLooks } from "../weapons"

/* What the effects of several kinds of event have in common. */

export * from "./colors"

/** The light of what the hero holds now. */
export const bladeLightOf = ({ ringer, weapon }: Run) =>
  (weapon ? weaponLooks[weapon] : heroLooks[ringer.hero]).bladeLight
/** Which way something is thrown that goes to a side, and a little up. */
export const wayTo = (direction: number) =>
  direction > 0 ? -0.22 : Math.PI + 0.22

/** The screen is never shaken more than this. */
export const MOST_SHAKE = 34
