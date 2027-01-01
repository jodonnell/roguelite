import { line } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two waves that part, with foam on them. */
export const secondWave = emblem((cut) => {
  for (const side of [-1, 1]) {
    const at = (points: readonly number[]) =>
      points.map((value, i) => (i % 2 ? value : value * side))
    cut(
      at([
        0, 40, 4, 10, 20, -18, 40, -24, 48, -8, 36, -8, 34, 8, 44, 24, 48, 40,
      ]),
      {
        colors: ["#2fa8c8", "#4ac4dc"],
        light: 1.05,
        isSoft: true,
        cut: (_, y) => (y < 6 ? 1 : 0),
        strokes: [
          line(at([10, 30, 14, 10, 26, -8]), 3, { paint: "#d0fff8" }),
          line(at([20, 32, 23, 14, 31, 0]), 2.6, { paint: "#d0fff8" }),
        ],
      },
    )
    cut(limb(at([8, 4, 22, -18, 42, -22, 46, -10]), [3, 6, 6, 3]), {
      colors: ["#f0fffc"],
      light: 1.4,
      isSoft: true,
      lead: 3,
    })
  }
  cut([-48, 32, -24, 26, 0, 34, 24, 26, 48, 32, 48, 47, -48, 47], {
    colors: ["#2a86b8"],
    strokes: [
      line([-40, 40, -20, 35, 0, 41, 20, 35, 40, 40], 3, { paint: "#a8f0f4" }),
    ],
    light: 0.95,
    isSoft: true,
  })
  cut([0, -44, 8, -26, 0, -14, -8, -26], {
    colors: ["#c8fff4"],
    light: 1.45,
    isSoft: true,
  })
})
