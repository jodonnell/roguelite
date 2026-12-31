import type { HeroName } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"

/** There are so many feathers in the tail, and so many upgrades at most. */
export const FEATHERS = 30

/** What has to be so before an upgrade opens. Until then it is only a dark shape. */
type Need = Readonly<
  /** Another upgrade, by its name, is lit up to this level. */
  | { type: "lit"; upgrade: string; level: number }
  | { type: "bosses"; count: number }
  /** An heir that was this hero has gone before. */
  | { type: "gone"; hero: HeroName }
>

/** Something to buy between two runs. It stays for all heirs to come. */
export type Upgrade = Readonly<{
  name: string
  /** What it is for, whichever level it has. */
  blurb: string
  /** What each level brings, from the first on: one line for each of them. */
  brings: readonly string[]
  /**
   * Its feather in the tail of the hen, that no other has: 0 to 5 are the inner
   * ones, 6 to 15 are in the middle, and 16 to 29 outside, each from the left.
   */
  feather: number
  levels: number
  /** The price of the first level, and how much dearer each next one is. */
  cost: number
  growth: number
  needs?: Need
  /** The only hero that it changes, if it isn't for all. */
  onlyFor?: HeroName
  /** Changes a hero's stats to what they are at this level, from 1 on. */
  change: (stats: Stats, level: number) => void
}>
