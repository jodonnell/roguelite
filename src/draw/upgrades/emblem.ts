import type { Cutter } from "@/src/draw/glass/sheet"

/** The picture of an upgrade, in the eye of its feather. */
export type Emblem = Readonly<{
  /** The colors of the feather around it. */
  feather: readonly string[]
  /** Cuts it from the back to the front, within 50 of 0, 0 each way. */
  draw: (cut: Cutter) => void
}>
