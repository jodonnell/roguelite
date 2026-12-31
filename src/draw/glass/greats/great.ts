import type { Cutter } from "../sheet"
import type { Mood } from "@/src/draw/moods/mood"

type GreatOptions = Readonly<{
  /** Cuts with numbers from 0 to `width` and `height`, from the top left. */
  cut: Cutter
  width: number
  height: number
  /** The colors of the part of the castle that the room is in. */
  hues: Mood
  seed: number
}>

/**
 * Draws the great thing of a room, behind all else. It isn't stood on, so it has no
 * gold, and is dimmer than what is fought. Platforms in front of all but its top
 * quarter are held by it, and get nothing else to stand on.
 */
export type CutGreat = (options: GreatOptions) => void
