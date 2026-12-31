import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A pot whose lid has come off. */
export const boilingOver = emblem((cut) => {
  for (const [x, lean] of [
    [-22, -8],
    [2, 6],
    [26, 10],
  ]) {
    cut(
      limb([x, -6, x + lean, -20, x - lean, -34, x + lean, -48], [6, 7, 5, 2]),
      {
        colors: ["#eafff4"],
        light: 1.3,
        isSoft: true,
      },
    )
  }
  cut([-34, -20, 20, -34, 22, -24, -32, -10], {
    colors: ["#8ad0a0"],
    light: 1.05,
  })
  cut(ellipse(-8, -34, 6, 5, 10), { colors: ["#ffc23e"], light: 1.2 })
  cut([-38, 0, 38, 0, 36, 34, 24, 47, -24, 47, -36, 34], {
    colors: ["#3f9a6a", "#4ab07a", "#34805a"],
    light: 1,
    cut: (x) => (x < -12 ? 1 : x > 14 ? 2 : 0),
  })
  cut(
    [
      -44, -6, 44, -6, 40, 7, 26, 8, 20, 20, 12, 8, -10, 8, -16, 26, -24, 8,
      -40, 7,
    ],
    {
      colors: ["#fff0c8", "#ffe0a0"],
      light: 1.3,
      isSoft: true,
    },
  )
})
