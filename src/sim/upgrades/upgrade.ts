import type { Stats } from "@/src/sim/stats"

/** Something to buy between two runs. It stays for all heirs to come. */
export type Upgrade = Readonly<{
  name: string
  /** What the next level does. */
  blurb: string
  /** Its place on the page of the book, in hundredths of its size. */
  page: Readonly<{ x: number; y: number }>
  levels: number
  /** The price of the first level, and how much dearer each next one is. */
  cost: number
  growth: number
  /** Changes a hero's stats to what they are at this level, from 1 on. */
  change: (stats: Stats, level: number) => void
}>
