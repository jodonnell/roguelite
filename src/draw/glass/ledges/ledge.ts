import type { Mood } from "@/src/draw/moods/mood"
import type { Cutter } from "../sheet"

type LedgeOptions = Readonly<{
  cut: Cutter
  /** The colors of the part of the castle that the room is in. */
  hues: Mood
  seed: number
  /** The left end of what is stood on, and how long it is. */
  x: number
  y: number
  width: number
  /** Whether it ends at stone, on its left and on its right. */
  isHeld: readonly [boolean, boolean]
}>

/**
 * Draws what is under a ledge. The slim edge that is stood on is laid over it later, and
 * nothing goes further down than a platform's glass does: about 45 pixels.
 */
export type CutLedge = (options: LedgeOptions) => void
