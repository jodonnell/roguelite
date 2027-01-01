import { line } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two gloves that hold on to each other, one of iron and one of silk. */
export const firmHandshake = emblem((cut) => {
  cut([-50, -16, -34, -24, -24, 16, -42, 24], {
    colors: ["#ffd45a", "#ffe9a0"],
    strokes: [line([-44, -12, -37, 17], 3, { paint: "#8a4a1e" })],
    light: 1.15,
    cut: (_, y) => (y < 0 ? 0 : 1),
  })
  cut([50, -20, 34, -26, 24, 14, 42, 22], {
    colors: ["#7a3a94", "#a03a98"],
    strokes: [line([44, -15, 37, 15], 3, { paint: "#ffe27a" })],
    light: 1.05,
    cut: (_, y) => (y < 0 ? 0 : 1),
  })
  // The hand from the right
  cut([32, -22, 10, -27, -8, -18, -14, 4, -2, 16, 14, 18, 26, 10], {
    colors: ["#ff9eea", "#f07ad8"],
    light: 1.15,
    cut: (_, y) => (y < -4 ? 0 : 1),
    isSoft: true,
  })
  // And that from the left around it
  cut([-32, -20, -14, -26, 6, -22, 10, -13, -6, -9, -8, 14, -24, 14], {
    colors: ["#b8d4f4", "#dcecff"],
    light: 1.15,
    cut: (_, y) => (y < -8 ? 1 : 0),
    isSoft: true,
  })
  for (const [i, y] of [-6, 3, 12, 20].entries()) {
    cut(limb([-10 + i * 2, y, 8, y + 1, 22 - i * 4, y - 3], [5, 5, 4]), {
      colors: ["#c8e0fa"],
      light: 1.15,
      lead: 3,
      isSoft: true,
    })
  }
  for (const [x, y, toX, toY] of [
    [-16, -36, -21, -46],
    [0, -37, 0, -49],
    [16, -36, 21, -46],
  ]) {
    cut(limb([x, y, toX, toY], [2.4, 3.4]), {
      colors: ["#ffe08a"],
      light: 1.4,
      lead: 2.6,
    })
  }
})
