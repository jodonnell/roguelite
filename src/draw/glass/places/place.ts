import type { Mood } from "@/src/draw/moods/mood"
import type { RoomName } from "@/src/sim/rooms"
import type { Cells } from "../cells"
import type { Character } from "../characters/character"
import type { Footing } from "../footing"
import type { LayerName } from "../layers"
import type { Cutter, Glass, Sheet } from "../sheet"
import type { Points } from "../shapes"
import type { StoneLook } from "../stone"
import type { Picture } from "../windows/picture"

/*
 * What a part of the castle is built of, in every one of its rooms. What a room cuts for
 * itself stands before that, in the colors of its part. A part without one of these has
 * the walls that each room has painted for itself.
 */

export type Wall = Readonly<{
  /** The whole sheet of the far wall. */
  x: number
  y: number
  width: number
  height: number
  cells: Cells
  seed: number
  sheets: Readonly<Record<LayerName, Sheet>>
  /** Whether the great window is before a place of the room. */
  isTaken: (x: number, y: number) => boolean
  /** Cuts the plain wall of any other part, for what is to be seen between its own. */
  cutPlain: (cut: Cutter) => void
  /** Which room it is, if that is known. */
  name?: RoomName
}>

/** All but its wall can be left out. Then it is as in any other part. */
export type Place = Readonly<{
  /** Rooms that look like it, though no part is named for them: the halls of its lords. */
  halls?: readonly string[]
  /** What becomes of what a room does otherwise. */
  character?: (usual: Character | undefined, name?: RoomName) => Character
  /**
   * These go before those of a mood and of a room. Without them all colors of a room lean
   * to those of the night of its part, as in `homes.ts`.
   */
  colors?: Partial<Mood>
  /** All of its far wall. */
  wall: (wall: Wall) => void
  /** Whether something is a wall that a room has of its own. It is left out here. */
  isWall?: (points: Points, glass: Glass, cells: Cells) => boolean
  /** What becomes of the great window of a room. */
  window?: (usual: Picture) => Picture
  /**
   * What a room without a great window gets: the same one, where it is free, or none.
   * If it says nothing, these are the small ones of its part, as in `homes.ts`.
   */
  whereNone?: "window" | "nothing"
  /** What its platforms stand on, behind all that a room has of its own. */
  cutProps?: (cut: Cutter, cells: Cells, footings: readonly Footing[]) => void
  /** The colors of what a room has cut for itself, before it steps back or stands out. */
  tint?: (cut: Cutter) => Cutter
  /** The same, after that. This goes for the great window too. */
  glaze?: (cut: Cutter) => Cutter
  /**
   * How what is only at the wall steps back, and how what is solid stands out. If it says
   * nothing, the one is dim and the other bright, as in `recede.ts`.
   */
  recede?: (cut: Cutter) => Cutter
  stand?: (cut: Cutter) => Cutter
  stone?: StoneLook
  /** What the fronts of its platforms are made of. */
  boards?: readonly string[]
  /** The colors of what threads hang from. */
  threads?: readonly string[]
  /**
   * It is light paper, where light is turned round: what is seen against it is dark, and
   * nothing stands before it. This goes for what is drawn while one plays too.
   */
  isPaper?: boolean
  /** The lamps that hang in it have green shades, and their light is as green. */
  hasGreenLamps?: boolean
  /** So many times as far aside as elsewhere is the sun: then its rays are low. */
  sunAside?: number
}>
