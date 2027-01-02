import type { Mood } from "@/src/draw/moods/mood"
import type { Cut } from "../cuts"
import type { Cutter } from "../sheet"
import type { WindowName } from "../windows"

type Place = Readonly<{ x: number; y: number }>

/**
 * What the painter of rooms does otherwise in one room. It runs on another thread, so
 * it can only use what cuts glass. All of it can be left out.
 */
export type Character = Readonly<{
  /** The colors of the far wall, in place of those of its mood. */
  hues?: Pick<Mood, "wall" | "column" | "niche" | "deep">
  /** The colors of its stone. */
  stone?: readonly string[]
  /** How its stone is cut, if it isn't laid in courses. */
  stoneCut?: Cut
  /** Which great window it has, or none. */
  window?: WindowName | null
  /** Both of its sides are alike, so its window is right in the middle. */
  isEven?: boolean
  /** Where the light that pours in comes from, and what it seems to come through. */
  sun?: Place
  /** The middle of what shines: a window of its own, a stove, a hole in the roof. */
  shine?: Place
  /** Whether arches and columns stand along the far wall. They do, if it says nothing. */
  hasNave?: boolean
  /** Whether its own walls stay, where a part of the castle has walls of its own. */
  keepsWalls?: boolean
  /**
   * Whether each platform is a slab on chains. If not, only its slim edge is cut, and
   * `back` or `front` shows what it is and what holds it.
   */
  hasSlabs?: boolean
  /**
   * Where the windows of its part are, by their middle in cells. Without it they come
   * where they hide the least.
   */
  windowsAt?: readonly Readonly<{ x: number; y: number }>[]
  /**
   * What the front boards of its platforms are made of, if it has no slabs. They are of
   * light wood, if it says nothing. With null there are none, as `holds` cuts them all.
   */
  boards?: readonly string[] | null
  /**
   * Whether it was made for the open sky. In all others nothing that is as large as a wall
   * is cut where there are no walls.
   */
  isOpenAir?: boolean
  /** Whether blind windows are let into thick stone. They are, if it says nothing. */
  hasRoses?: boolean
  /** Whether lamps hang in it. They do, if it says nothing. */
  hasLamps?: boolean
  /**
   * Cuts what stands or hangs before the far wall, in pixels of the room. Glass that
   * `shines` throws its color into the room once that is won. Keep the rest at a light
   * of 0.6 or less, as foes have to be brighter.
   */
  back?: (cut: Cutter, seed: number) => void
  /**
   * Cuts what can be stood on or bumped into, and is neither stone nor a plain board. It
   * comes before all that `back` cuts, which steps back by itself: see `recede.ts`.
   */
  holds?: (cut: Cutter, seed: number) => void
  /** Cuts what lies over the stone and the platforms, such as a trim of their own. */
  front?: (cut: Cutter, seed: number) => void
}>
