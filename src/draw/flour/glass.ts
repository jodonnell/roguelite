import { ellipse } from "../glass/shapes"
import type { Glass, Shape } from "../glass/paintPart"

/** How far a cloud reaches as it is painted. It is shown as large as it is. */
export const PAINTED_REACH = 130

type Puff = readonly [x: number, y: number, size: number]

/**
 * The puffs that make up a cloud, from its top to its foot: what is further down
 * is in front, as it billows. Three clouds, so that no two in a row are alike.
 */
const CLOUDS: readonly (readonly Puff[])[] = [
  [
    [-12, -80, 50],
    [56, -66, 42],
    [-72, -42, 46],
    [86, -14, 42],
    [18, -30, 62],
    [-92, 14, 36],
    [-46, 20, 58],
    [52, 34, 60],
    [-62, 72, 38],
    [0, 78, 48],
    [70, 80, 30],
  ],
  [
    [28, -84, 44],
    [-38, -70, 56],
    [76, -48, 44],
    [-88, -20, 40],
    [22, -26, 54],
    [92, 12, 36],
    [-32, 20, 64],
    [50, 42, 52],
    [-84, 52, 34],
    [-28, 84, 42],
    [34, 86, 38],
  ],
  [
    [-52, -76, 38],
    [12, -72, 58],
    [80, -36, 48],
    [-82, -24, 46],
    [-14, -16, 56],
    [66, 30, 58],
    [-94, 36, 34],
    [-40, 50, 58],
    [22, 74, 50],
    [84, 78, 26],
  ],
]

/** What faces the light at the top left is cut off as a rim of its own. */
const puff = (
  [x, y, size]: Puff,
  [rim, high, low]: readonly string[],
  light: number,
): Shape => ({
  points: ellipse(x, y, size, size * 0.94, 16),
  colors: [y < 10 ? rim : high, y < 10 ? high : low],
  light: light * (1.05 - y / 420),
  outer: 3.5,
  inner: 1.8,
  cut: (px, py) =>
    Math.hypot(px - x - size * 0.2, py - y - size * 0.34) < size * 0.98 ? 1 : 0,
})

const cloudOf = (
  puffs: readonly Puff[],
  colors: readonly string[],
  light: number,
): Glass => puffs.map((one) => puff(one, colors, light))

/**
 * Each cloud twice: as flour, which is dim beside the foes, and as it is just
 * before it goes up.
 */
export const cloudGlass = CLOUDS.map((puffs) => ({
  milk: cloudOf(puffs, ["#d9cdbd", "#a79db4", "#7d7599"], 0.8),
  ember: cloudOf(puffs, ["#fffbe0", "#ffe07a", "#ffb93a"], 1.6),
}))
