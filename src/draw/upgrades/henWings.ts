import { line } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two wings on a cord, for whoever ties them on. */
export const henWings = emblem((cut) => {
  for (const side of [-1, 1]) {
    const at = (points: readonly number[]) =>
      points.map((value, i) => (i % 2 ? value : value * side))
    for (const [x, y, color] of [
      [24, 38, "#8ab0e0"],
      [40, 22, "#c8dcf6"],
      [47, 0, "#a4c0e4"],
      [45, -24, "#ecf6ff"],
    ] as const) {
      cut(at(limb([6, -12, (x + 8) / 2 + 3, y / 2 - 9, x, y], [6, 8.5, 5])), {
        colors: [color],
        strokes: [
          line(at([10, -12, (x + 8) / 2 + 3, y / 2 - 8, x - 4, y - 1]), 2.4, {
            paint: "#4a62a0",
          }),
        ],
        light: 1.1,
        isSoft: true,
        lead: 3.6,
      })
    }
    cut(at([3, -4, 5, -26, 20, -40, 36, -40, 26, -22, 16, -4, 8, 4]), {
      colors: ["#ffe6b8", "#f0cc8c"],
      strokes: [0, 1, 2].map((i) =>
        line(
          at([
            10 + i * 7,
            -14 - i * 6,
            16 + i * 6,
            -13 - i * 7,
            17 + i * 6,
            -19 - i * 7,
          ]),
          2.6,
          { paint: "#a8683a" },
        ),
      ),
      light: 1.15,
      cut: (x, y) => (Math.abs(x) + y < -4 ? 0 : 1),
      isSoft: true,
    })
  }
  cut([-7, -20, 0, -27, 7, -20, 5, 6, 0, 12, -5, 6], {
    colors: ["#6a86b8"],
    light: 1,
  })
})
