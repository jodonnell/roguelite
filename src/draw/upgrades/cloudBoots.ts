import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import type { Emblem } from "./emblem"

/** A boot with nothing under it but a cloud. */
export const cloudBoots: Emblem = {
  feather: ["#4ab4dc", "#62c6e6", "#3a9ccc"],
  draw(cut) {
    cut([-20, -36, 10, -36, 9, -8, 30, 0, 42, 12, 40, 24, -20, 24], {
      colors: ["#c4583a", "#d86a44", "#b04a36"],
      light: 0.95,
      cut: (x, y) => (y < -8 ? 0 : x < 8 ? 1 : 2),
    })
    cut([-25, -47, 15, -47, 13, -32, -23, -32], {
      colors: ["#ffd060"],
      light: 1.05,
    })
    const wool = { colors: ["#ffffff", "#e4f4ff", "#cfe8fc"], light: 1.05 }
    for (const [x, y, size] of [
      [-34, 26, 15],
      [34, 27, 15],
      [-14, 33, 17],
      [14, 34, 17],
    ]) {
      cut(ellipse(x, y, size, size * 0.86), { ...wool, cut: fan(x, y, 3) })
    }
  },
}
