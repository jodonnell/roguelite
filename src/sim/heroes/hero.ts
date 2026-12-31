import type { Stats } from "@/src/sim/stats"

/** One of the heroes that an heir can be. */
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
  /**
   * What it does to a weapon that it finds: how hard it hits with it, how long it
   * takes to swing it and how far it gets, as parts of what the weapon says.
   */
  hand: Readonly<{ strength: number; tempo: number; arm: number }>
}>
