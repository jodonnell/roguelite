import { ellipse } from "../glass/shapes"
import type { Glass, Shape } from "../glass/paintPart"

/** How far a cloud reaches as it is painted. It is shown as large as it is. */
export const PAINTED_REACH = 130

/** The puffs that make up a cloud, from back to front: x, y and how large. */
const PUFFS = [
  [-88, -16, 42],
  [90, 8, 40],
  [-22, 66, 46],
  [40, 62, 46],
  [-72, 42, 48],
  [78, 42, 40],
  [62, -48, 52],
  [-50, -62, 54],
  [10, -80, 48],
  [2, -4, 68],
] as const

/** A puff with a rim of light at its top left. Those further down are darker. */
const puff = (
  [x, y, size]: readonly [number, number, number],
  [rim, high, low]: readonly string[],
  light: number,
): Shape => ({
  points: ellipse(x, y, size, size * 0.96, 18),
  colors: [y < 30 ? rim : high, y < 30 ? high : low],
  light: light * (y < 30 ? 1.08 : 0.92),
  outer: 4,
  inner: 2.4,
  cut: (px, py) =>
    Math.hypot(px - x - size * 0.24, py - y - size * 0.3) < size ? 1 : 0,
})

const cloudOf = (
  colors: readonly string[],
  light: number,
  side: 1 | -1,
): Glass =>
  PUFFS.map(([x, y, size]) => puff([x * side, y, size], colors, light))

/** The same cloud twice: as flour, and as it is just before it goes up. */
export const cloudGlass = ([1, -1] as const).map((side) => ({
  milk: cloudOf(["#fffbea", "#ffe9c4", "#d9c3d4"], 1.12, side),
  ember: cloudOf(["#fffbe0", "#ffe07a", "#ffb93a"], 1.6, side),
}))
