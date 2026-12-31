import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import type { Points } from "@/src/draw/glass/shapes"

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
  /** It strikes along with a blow, which is seen already: it only glints. */
  isBlow?: boolean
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

/** A star with so many points, as far as `long`, and `short` in between. */
export const starOf = (
  x: number,
  y: number,
  long: number,
  short: number,
  count: number,
): number[] =>
  Array.from({ length: count * 2 }, (_, i) => {
    const way = (i / count) * Math.PI - Math.PI / 2
    const far = i % 2 ? short : long
    return [x + Math.cos(way) * far, y + Math.sin(way) * far]
  }).flat()
