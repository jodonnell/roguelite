import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Four balls over two hands, no two of them alike. */
export const juggler = emblem((cut) => {
  for (const side of [-1, 1]) {
    cut(limb([side * 14, 48, side * 34, 34, side * 40, 18], [8, 8, 7]), {
      colors: ["#e0b8f8"],
      light: 1,
      isSoft: true,
    })
  }
  const balls = [
    [-38, 0, "#6ac8ff"],
    [-17, -31, "#ffd45a"],
    [17, -31, "#ff9ad8"],
    [38, 0, "#8ff09a"],
  ] as const
  for (const [x, y, color] of balls) {
    cut(ellipse(x, y, 13, 13, 16), {
      colors: [color, "#fffbe8"],
      light: 1.3,
      cut: (px, py) => (Math.abs(px - x + (py - y) * 0.6) < 4 ? 1 : 0),
    })
  }
  cut([0, 4, 9, 20, 0, 36, -9, 20], { colors: ["#c05ae0"], light: 1 })
})
