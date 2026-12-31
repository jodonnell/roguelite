import type { Stats } from "@/src/sim/stats"
import type { Material } from "./materials"

/** The places on an heir where something can be worn. */
export const SLOTS = ["head", "body", "hand", "feet", "keepsake"] as const
export type Slot = (typeof SLOTS)[number]

/** Something to wear. */
export type Piece = Readonly<{
  name: string
  blurb: string
  slot: Slot
  /** What it is made of, and what is left of it once it is melted. */
  made: readonly [Material, Material]
  /** Changes the stats of who wears it. `might` is 1 for one of lead. */
  change: (stats: Stats, might: number) => void
}>

/** Four pieces that belong together, and leave one place free for another. */
export type GearSet = Readonly<{
  name: string
  /** What it is good for, in a word or two. */
  aim: string
  /** What two of it do, and what all four of it do, in plain words. */
  two: string
  four: string
  pieces: Readonly<Record<string, Piece>>
  /**
   * What wearing so many of it, two or more, does to the stats. What else it
   * does is in the file of the same name in `powers/`.
   */
  change?: (stats: Stats, count: number) => void
}>
