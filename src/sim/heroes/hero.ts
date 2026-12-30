import type { Stats } from "@/src/sim/stats"

/** One of the heroes that an heir can be. */
export type HeroKind = Readonly<{
  name: string
  blurb: string
  stats: Readonly<Stats>
}>
