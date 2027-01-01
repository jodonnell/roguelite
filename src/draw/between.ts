import type { Body } from "@/src/sim/body"
import { smooth as smoothOf } from "@/src/sim/between"

export const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part

/** Anything from one value to another. Only for looks: the rules draw from their seed. */
export const chance = (from: number, to: number) => mix(from, to, Math.random())

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

/** Begins and ends softly, and stays at 0 before and at 1 after that. */
export const smooth = (value: number) => smoothOf(clamp01(value))

/** The same on the way from one value to another: 0 at the first, 1 at the second. */
export const smoothFrom = (from: number, to: number, value: number) =>
  smooth((value - from) / (to - from))

/** Where a body is between its last two steps. */
export const placeOf = (
  { x, y, wasX, wasY }: Pick<Body, "x" | "y" | "wasX" | "wasY">,
  alpha: number,
) => ({ x: mix(wasX, x, alpha), y: mix(wasY, y, alpha) })

/** A color on the way from one to another, both as "#rrggbb". */
export const mixColors = (from: string, to: string, part: number): number => {
  const [one, other] = [from, to].map((color) => parseInt(color.slice(1), 16))
  return [16, 8, 0].reduce(
    (color, by) =>
      color |
      (Math.round(mix((one >> by) & 255, (other >> by) & 255, part)) << by),
    0,
  )
}
