import type { Stats } from "@/src/sim/stats"

/** One of the heroes that an heir can be. */
export type HeroKind = Readonly<{
  name: string
  blurb: string
  /** What the key of its knack does, in a few words, if it has one. */
  knack?: string
  stats: Readonly<Stats>
}>
