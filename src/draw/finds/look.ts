import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import type { Points } from "@/src/draw/glass/shapes"

export { starOf } from "../glass/shapes"

/** What a find looks like. */
export type FindLook = Readonly<{
  /** Its picture, within 90 of 0, 0 each way, from the back to the front. */
  emblem: Glass
  /** The light that it throws, and that of all it does. None is red. */
  colors: readonly [string, string, string]
  /**
   * For how many steps its picture pops up where it does something, if nothing
   * else tells whose doing it was.
   */
  pops?: number
}>

/** A pane of an emblem, with lead that is still seen when it is small. */
export const pane = (
  points: Points,
  colors: string | readonly string[],
  more: Omit<Partial<Shape>, "points" | "colors"> = {},
): Shape => ({
  points,
  colors: typeof colors === "string" ? [colors] : colors,
  light: 1.1,
  outer: 7,
  inner: 3.5,
  ...more,
})

export const DARK = "#1a1030"
