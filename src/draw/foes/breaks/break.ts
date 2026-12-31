import type { Glass } from "../../glass/paintPart"
import type { MannerName } from "../comeApart"

/** Small bits that a foe leaves, beside its own parts. */
type Scraps = Readonly<{
  glass: Glass
  /** How they fly, and lie down. */
  manner: MannerName
  count: number
  /** How large they are, about, where 1 is as they are painted. */
  size?: number
  /** Which of the foe's colors they have, or which of their own. Else it is all of it. */
  colors?: readonly (number | string)[]
}>

/** A way to break, that all foes share that are made of the same. */
export type Break = Readonly<{
  /** Its largest parts crack into so many pieces across and down. */
  cut?: readonly [across: number, down: number]
  /** Not even a hard blow makes more of them. */
  isAlwaysSo?: boolean
  /** So many of its parts do, if it isn't one. */
  most?: number
  /** How the largest part comes down, if it is not as `partings` says. */
  body?: MannerName
  /** For so many steps it still stands, and one sees the crack. */
  stands?: number
  scraps: readonly Scraps[]
}>
