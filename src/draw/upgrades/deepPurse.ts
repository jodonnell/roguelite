import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import type { Emblem } from "./emblem"

/** A purse with more in it than there is room for. */
export const deepPurse: Emblem = {
  feather: ["#3aa86a", "#4cba78", "#2f925e"],
  draw(cut) {
    for (const [x, y] of [
      [-15, -30],
      [16, -29],
      [1, -38],
    ]) {
      cut(ellipse(x, y, 12, 12, 16), {
        colors: ["#ffd84a", "#ffe988"],
        light: 1.15,
        cut: (px) => (px < x ? 0 : 1),
        lead: 4,
      })
    }
    cut(
      [
        -28, -26, 0, -20, 28, -26, 20, -8, 40, 14, 38, 36, 18, 47, -18, 47, -38,
        36, -40, 14, -20, -8,
      ],
      {
        colors: ["#c0447a", "#d2548a", "#a83a72"],
        light: 0.92,
        cut: fan(0, -40, 26),
        isSoft: true,
      },
    )
    cut(limb([-23, -9, 0, -5, 23, -9], [5, 5, 5]), {
      colors: ["#ffc23e", "#ffd66a"],
      light: 1.05,
      cut: strips(0, 15),
      lead: 4,
    })
    cut(ellipse(0, 18, 11, 11, 16), {
      colors: ["#ffd84a"],
      light: 1.1,
      lead: 4,
    })
  },
}
