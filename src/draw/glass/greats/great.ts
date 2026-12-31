import type { Cutter } from "../sheet"
import type { Hues } from "../walls"

type GreatOptions = Readonly<{
  /** Cuts with numbers from 0 to `width` and `height`, from the top left. */
  cut: Cutter
  width: number
  height: number
  hues: Hues
  seed: number
}>

/**
 * Draws the great thing of a room, behind all else. It isn't stood on, so it has no
 * gold, and is dimmer than what is fought. One of several screens is drawn once for
 * each of them, and has to come out the same.
 */
export type CutGreat = (options: GreatOptions) => void
