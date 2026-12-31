import type { Stats } from "@/src/sim/stats"

/** There are so many feathers in the tail, and so many upgrades at most. */
export const FEATHERS = 30

/** Something to buy between two runs. It stays for all heirs to come. */
export type Upgrade = Readonly<{
  name: string
  /** What the next level does. */
  blurb: string
  /**
   * Its feather in the tail of the hen, that no other has: 0 to 5 are the inner
   * ones, 6 to 15 are in the middle, and 16 to 29 outside, each from the left.
   */
  feather: number
  levels: number
  /** The price of the first level, and how much dearer each next one is. */
  cost: number
  growth: number
  /** Changes a hero's stats to what they are at this level, from 1 on. */
  change: (stats: Stats, level: number) => void
}>
