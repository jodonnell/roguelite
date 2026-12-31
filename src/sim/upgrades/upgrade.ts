import type { HeroName } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"

/** A way to play, for which a plume of the tail stands. */
export type Plume =
  "gold" | "finds" | "dash" | "strike" | "plunge" | "knack" | "life"

/** A plume of the tail, or a chick at the feet of the hen, which is one hero's. */
export type Branch = Plume | HeroName

/** What has to be so before an upgrade opens. Until then it is only a dark shape. */
export type Need = Readonly<
  /** The one before it in its branch is lit up to this level. */
  | { type: "before"; level: number }
  /** So many lights are lit in its branch. */
  | { type: "lights"; count: number }
  /** All else in its branch is complete. Before that, it isn't even seen. */
  | { type: "whole" }
  | { type: "bosses"; count: number }
  /** An heir that was this hero has gone before. */
  | { type: "gone"; hero: HeroName }
>

/** Something to buy between two runs. It stays for all heirs to come. */
export type Upgrade = Readonly<{
  name: string
  /** What it is for, whichever level it has. */
  blurb: string
  /**
   * What each level brings, from the first on: one line for each of them. One without a
   * last level says the same each time.
   */
  brings: readonly string[]
  /** The branch that it is on. On that of a hero, it changes only that hero. */
  branch: Branch
  /** Where on the branch it is: 0 is next to the hen, and no two are in one place. */
  place: number
  /** It is the great one that a branch leads to, and as large as that. */
  isGreat?: boolean
  /** How many there are. It is `Infinity` if there is no last one. */
  levels: number
  /** The price of the first level, and how much dearer each next one is. */
  cost: number
  growth: number
  /** If it isn't said, the one before it has to be lit twice: see `tree.ts`. */
  needs?: Need
  /**
   * Changes a hero's stats to what they are at this level, from 1 on. What stats don't
   * say is a trick: see `src/sim/tricks/bought/`.
   */
  change?: (stats: Stats, level: number) => void
}>
