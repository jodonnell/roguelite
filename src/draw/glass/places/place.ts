import type { Mood } from "@/src/draw/moods/mood"
import type { Cut } from "../cuts"
import type { Cutter, Glass } from "../sheet"
import type { Picture } from "../windows/picture"

/*
 * What a part of the castle is built of, in every one of its rooms. What a room cuts for
 * itself stands before that, in the colors of its part. Without one of these, each room
 * has the walls that it has painted for itself.
 */

export type WallOptions = Readonly<{
  cut: Cutter
  /** The whole sheet of the far wall. */
  x: number
  y: number
  width: number
  height: number
  seed: number
  /** Whether there is air before a place of it. */
  isOpen: (x: number, y: number) => boolean
}>

export type Place = Readonly<{
  /** These go before those of a mood and of a room. */
  colors: Partial<Mood>
  /** How its stone is cut. */
  stoneCut: Cut
  /** Under its ceilings are steps, and not vaults. */
  isStraight: boolean
  /** What the fronts of its platforms are made of. */
  boards: readonly string[]
  /** The lamps that hang in it have green shades, and their light is as green. */
  hasGreenLamps: boolean
  /** All of its far wall. */
  wall: (options: WallOptions) => void
  /** The window of its rooms. There is one in each. */
  window: Picture
  /** What a room has cut for itself, as it looks here. */
  tint: (glass: Glass) => Glass
}>
