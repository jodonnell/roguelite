import type { HeroName } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"

/** A way to play, for which a plume of the tail stands. */
export type Plume =
  "gold" | "finds" | "dash" | "strike" | "plunge" | "hide" | "life"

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
  /** The family has been so deep in the castle: see `depthOf`. */
  | { type: "deep"; count: number }
  /** An heir that was this hero has gone before. */
  | { type: "gone"; hero: HeroName }
>

/** A number of a hero that is shown on the page: see `numbers.ts`. */
export type Shown =
  "damage" | "health" | "harm" | "lucky" | "mending" | "cakes" | "gold" | "home"

/** Something to buy between two runs. It stays for all heirs to come. */
export type Upgrade = Readonly<{
  name: string
  /** What it does, in at most 8 words that a player would use. */
  does: string
  /** Something to smile at, small, under what it does. */
  joke: string
  /**
   * What each level brings, from the first on: one line for each of them. One that is
   * plain strength shows a number instead, as it is now and as it would be.
   */
  brings?: readonly string[]
  shows?: Shown
  /** The hero of its branch hatches with it, and may be an heir from then on. */
  hatches?: true
  /** The branch that it is on. On that of a hero, it changes only that hero. */
  branch: Branch
  /** Where on the branch it is: 0 is next to the hen, and no two are in one place. */
  place: number
  /** It is the great one that a branch leads to, and as large as that. */
  isGreat?: boolean
  /** How many there are. It is `Infinity` if there is no last one. */
  levels: number
  /**
   * The price of the first level, and how much dearer each next one is. What is farther
   * out on its branch costs more than this: see `priceOf` in `tree.ts`.
   */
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

/**
 * What so many levels bring together. The first brings the most, as whoever has bought
 * one has to feel it in the next room.
 */
export const upTo = (steps: readonly number[], level: number): number =>
  steps.slice(0, level).reduce((sum, step) => sum + step, 0)
