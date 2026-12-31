import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Strokes, counted in fives, as on the wall of a workshop. */
export const oneMoreStroke = emblem((cut) => {
  for (const x of [-30, -12, 6, 24]) {
    cut(limb([x, -34, x + 3, 34], [6, 5]), {
      colors: ["#cfe8ff", "#8ab8f0"],
      light: 1.2,
      cut: (_, y) => (y < 0 ? 0 : 1),
    })
  }
  cut(limb([-44, 22, 44, -22], [6, 5]), { colors: ["#ffd45a"], light: 1.4 })
})
