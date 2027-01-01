import { line } from "@/src/draw/glass/brush"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A brass knocker with a face, that has just come down. */
export const doorKnocker = emblem((cut) => {
  cut(ellipse(0, -14, 32, 31, 24), {
    colors: ["#3f9a80", "#4ab090"],
    light: 0.9,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut(ellipse(0, -16, 20, 20, 20), {
    colors: ["#ffc23e"],
    light: 1.15,
    strokes: [
      // Its brows, its nose, and a wreath for hair
      line([-14, -27, -8, -30, -3, -26], 3, { paint: "#7a3a1e" }),
      line([14, -27, 8, -30, 3, -26], 3, { paint: "#7a3a1e" }),
      line([0, -20, -2, -13, 2, -12], 2.6, { paint: "#7a3a1e" }),
      line([-8, -6, 0, -3, 8, -6], 2.8, { paint: "#7a3a1e" }),
    ],
  })
  for (const side of [-1, 1]) {
    cut(ellipse(side * 8, -20, 4, 5, 10), {
      colors: ["#3a2050"],
      light: 0.5,
      lead: 2,
    })
  }
  cut(
    limb(
      [-13, -8, -28, 16, -14, 38, 14, 38, 28, 16, 13, -8],
      [4, 6, 8, 8, 6, 4],
    ),
    {
      colors: ["#ffd86a", "#ffe9a0"],
      light: 1.25,
      isSoft: true,
      cut: (_, y) => (y > 24 ? 1 : 0),
    },
  )
  for (const side of [-1, 1]) {
    cut(limb([side * 32, 34, side * 46, 44], [4, 1.5]), {
      colors: ["#fff6c8"],
      light: 1.5,
      lead: 3,
    })
  }
})
