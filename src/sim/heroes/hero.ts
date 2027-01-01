import type { Stats } from "@/src/sim/stats"

/** One of the heroes that a ringer can be. */
export type HeroKind = Readonly<{
  name: string
  blurb: string
  /** What the key of its knack does, in a few words, if it has one. */
  knack?: string
  /** What the attack and the dash do, in as few, if it has its own. */
  attack?: string
  dash?: string
  stats: Readonly<Stats>
  /** What it sets out with. Its stats are among the hero's own. */
  weapon: Readonly<{ name: string; blurb: string }>
}>
