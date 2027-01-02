import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"

/** Half as wide as it was painted. It lies on the floor at 0, 0. */
export const POOL_WIDE = 130

/** Honey that has run out on stone, thick enough to stand up at its rim. */
export const honeyPool: Glass = [
  {
    points: [
      -130, 6, -126, -10, -104, -15, -80, -27, -48, -24, -18, -34, 16, -28, 44,
      -33, 76, -24, 102, -18, 126, -10, 130, 6, 104, 11, 70, 9, 52, 17, 30, 10,
      -14, 13, -40, 20, -58, 10, -98, 12,
    ],
    colors: ["#ff9a1a"],
    light: 1.4,
    outer: 5,
    painted: {
      deep: "#b04e10",
      high: "#ffc84a",
      round: 13,
      strokes: [
        line([-96, -8, -76, -18, -50, -17, -20, -26, 8, -23], 4.5, {
          paint: "#fffbe0",
        }),
        line([30, -22, 48, -25, 72, -17], 4, { paint: "#fffbe0" }),
        line([-60, 3, -20, 1, 24, 3, 70, 0], 2.2, { strength: 0.4 }),
      ],
    },
  },
]
