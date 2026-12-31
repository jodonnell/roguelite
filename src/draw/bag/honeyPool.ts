import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"

/** Half as wide as it was painted. It lies on the floor at 0, 0. */
export const POOL_WIDE = 130

/** Honey that has run out on stone, thick enough to stand up at its rim. */
export const honeyPool: Glass = [
  {
    points: [
      -130, 4, -122, -8, -96, -12, -78, -20, -46, -17, -20, -23, 14, -18, 40,
      -24, 72, -17, 98, -14, 122, -8, 130, 4, 104, 11, 70, 9, 52, 17, 30, 10,
      -14, 13, -40, 20, -58, 10, -98, 12,
    ],
    colors: ["#ffb02a"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#a8481c",
      high: "#fff0a0",
      round: 13,
      strokes: [
        wash([-92, -5, -40, -10, 10, -9, 60, -10, 100, -4], 5, 0.6, "#fff6c8"),
        line([-60, 3, -20, 1, 24, 3, 70, 0], 2.2, { strength: 0.4 }),
      ],
    },
  },
]
