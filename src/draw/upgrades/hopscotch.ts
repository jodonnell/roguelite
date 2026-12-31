import { limb } from "@/src/draw/glass/shapes"
import type { Emblem } from "./emblem"

/** Squares on a pavement, up to the last, and the chalk that drew them. */
export const hopscotch: Emblem = {
  feather: ["#5a6a84", "#6e809c", "#48566e"],
  draw(cut) {
    const square = (x: number, y: number, color: string) =>
      cut([x - 12, y - 11, x + 12, y - 11, x + 12, y + 11, x - 12, y + 11], {
        colors: [color],
        light: 1.1,
      })
    square(-10, 36, "#ff8ab0")
    square(-10, 13, "#ffd45a")
    square(-23, -10, "#8ae0c0")
    square(3, -10, "#8ab8ff")
    // Home is round at the top.
    cut([-23, -22, -22, -38, -10, -47, 2, -38, 3, -22], {
      colors: ["#fff4d0", "#ffe08a"],
      light: 1.2,
      cut: (x) => (x < -10 ? 0 : 1),
    })
    cut(limb([18, 34, 40, -8], [6.5, 7.5]), {
      colors: ["#ffffff", "#ffd0e0"],
      light: 1.15,
      cut: (_, y) => (y < 12 ? 0 : 1),
    })
  },
}
