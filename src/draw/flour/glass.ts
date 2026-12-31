import { line } from "../glass/brush"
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

type Look = Readonly<{
  colors: readonly [high: string, low: string]
  deep: string
  high: string
  light: number
}>

const MILK: Look = {
  colors: ["#c2b6b8", "#978fae"],
  deep: "#4a4478",
  high: "#efe4d2",
  light: 0.8,
}
const EMBER: Look = {
  colors: ["#ffe486", "#ffc04a"],
  deep: "#e07a1e",
  high: "#fffdea",
  light: 1.6,
}

/** Round as a ball, with a curl at its top where the flour rolls over. */
const puff = ([x, y, size]: Puff, i: number, look: Look): Shape => {
  const { colors, deep, high, light } = look
  const turn = i % 2 ? 1 : -1
  const curl = [0, 1, 2, 3, 4, 5].flatMap((step) => {
    const way = -2.9 + step * 0.8
    const far = size * (0.6 - step * 0.085)
    return [
      x + turn * Math.cos(way) * far,
      y - size * 0.22 + Math.sin(way) * far,
    ]
  })
  return {
    points: ellipse(x, y, size, size * 0.94, 16),
    colors: [colors[y < 10 ? 0 : 1]],
    light: light * (1.05 - y / 420),
    outer: 3.5,
    painted: {
      deep,
      high,
      round: size * 0.6,
      strokes: [line(curl, 3, { strength: 0.6 })],
    },
  }
}

const cloudOf = (puffs: readonly Puff[], look: Look): Glass =>
  puffs.map((one, i) => puff(one, i, look))

/**
 * Each cloud twice: as flour, which is dim beside the foes, and as it is just
 * before it goes up.
 */
export const cloudGlass = CLOUDS.map((puffs) => ({
  milk: cloudOf(puffs, MILK),
  ember: cloudOf(puffs, EMBER),
}))
