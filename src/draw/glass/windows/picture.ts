import type { Points } from "../shapes"
import type { Cutter } from "../sheet"

/** The picture in a great window. */
export type Picture = Readonly<{
  shape: "lancet" | "arch" | "rose"
  /** A rose is as high as it is wide. */
  width: number
  height: number
  /** As wide as its hall, it stands on the floor: a sill would look like a ledge. */
  isOnFloor?: true
  /**
   * Cuts it from the back to the front. The middle of the sill is at 0, 0, and
   * the top at minus its height. What is outside the window isn't seen.
   * `outline` is all of the window, for what is behind everything.
   */
  draw: (cut: Cutter, outline: Points) => void
}>
