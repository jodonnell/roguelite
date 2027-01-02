import type { Cutter } from "@/src/draw/glass/sheet"

/*
 * A part of the castle has a mood: its colors, its time of day, what is seen
 * outside of its windows, and what its rooms are built and furnished with. None
 * may be taken for another, also in the dark.
 */

/** What stands or hangs behind the hero, by what it is. */
export type Piece =
  | "shelf"
  | "barrels"
  | "table"
  | "urn"
  | "clock"
  | "stairs"
  | "statue"
  | "candles"

/** What drifts through the air outside. */
export type Weather =
  "snow" | "embers" | "drizzle" | "feathers" | "glowworms" | "gale" | "clouds"

type Colors = readonly string[]

export type Mood = Readonly<{
  /** The far wall: its field, its columns, its niches, and what is deepest. */
  wall: Colors
  column: Colors
  niche: Colors
  deep: Colors
  /** The stone that the room is built of, and its pale edge. */
  stone: Colors
  rim: Colors
  /** What is under the gold that one stands on, and what holds it. */
  deck: Colors
  prop: Colors
  /** Books, cloth and pots: a little more colorful than the rest. */
  trinket: Colors
  /** The way out. */
  way: Colors
  /** How light its wall is. Night is about 0.27. */
  light: number
  /** How its great windows end at the top. */
  outline: "lancet" | "arch" | "flat" | "round"
  /** What the wall has between its windows. */
  nave: "arcade" | "roundels" | "shelves" | "combs" | "planks" | "trellis"
  /** What hangs from the edges of its stone. */
  edge: "corbels" | "bricks" | "roots" | "eaves" | "drips"
  furniture: readonly Piece[]
  weather: Weather
  /** How bright the world outside is in a fight, and once it is won, if not as elsewhere. */
  outsideLight?: Readonly<{ fight: number; won: number }>
  /**
   * What a room that is out in it sinks into in a fight, from 0 to 1. If it says nothing,
   * that is the color of all of its sky, which a large moon turns to gray.
   */
  haze?: readonly [red: number, green: number, blue: number]
  /** What is seen outside, on a sheet of `FAR`: first the sky, then the land. */
  sky: (cut: Cutter) => void
  land: (cut: Cutter) => void
}>

/** How large the world outside is painted. */
export const FAR = { width: 2560, height: 1280 }
