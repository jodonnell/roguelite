import { ring, spot } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { box, ellipse } from "../glass/shapes"

/* The candles that others have lit before a great door. */

/** So high is each of the candles that others have lit. */
export const STUBS = [34, 22, 44, 16, 28] as const

export const stub = (height: number): Glass => [
  {
    points: ellipse(0, -3, 17, 6),
    colors: ["#c8b490"],
    light: 0.7,
    outer: 3.4,
  },
  {
    points: box(-8, -height, 16, height - 3),
    colors: ["#f0e0b8", "#e4cfa0"],
    light: 0.9,
    outer: 4,
    cut: strips(0, 22),
    painted: {
      deep: "#a87848",
      high: "#fffbe8",
      round: 5,
      strokes: [spot(ring(5, -height + 6, 3), "#fffbe8", { strength: 0.7 })],
    },
  },
]

/** The flame of one, from its wick up. */
export const flame: Glass = [
  {
    points: [0, 3, -7, -6, -5, -15, 1, -27, 6, -14, 7, -5],
    colors: ["#ffd060"],
    light: 1.35,
    outer: 2.4,
    painted: { deep: "#f09030", high: "#fffbe0", round: 5 },
  },
]
