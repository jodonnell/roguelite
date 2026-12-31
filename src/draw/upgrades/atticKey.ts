import { ellipse, limb } from "@/src/draw/glass/shapes"
import { fan, strips } from "@/src/draw/glass/cuts"
import type { Emblem } from "./emblem"

/** The key to the attic, with a label that nobody can read any more. */
export const atticKey: Emblem = {
  feather: ["#8a5a3a", "#a06c46", "#744a30"],
  draw(cut) {
    const brass = { colors: ["#ffcf4a", "#ffe07a", "#e8a82e"], light: 1.1 }
    cut(limb([-22, -10, -38, 8, -34, 30], [2, 3, 2]), {
      colors: ["#ff6a7a"],
      light: 1,
      lead: 3.4,
    })
    cut([-46, 22, -24, 20, -20, 44, -44, 47], {
      colors: ["#fff4d8", "#f0dcb0"],
      light: 1.05,
      cut: strips(1.4, 13),
    })
    cut([-2, -6, 8, -16, 42, 22, 32, 32], { ...brass, cut: strips(0.8, 16) })
    cut([20, 30, 30, 20, 38, 28, 28, 40], brass)
    cut([33, 42, 42, 32, 49, 40, 40, 49], brass)
    cut(ellipse(-15, -21, 27, 25, 22), { ...brass, cut: fan(-15, -21, 7) })
    // The night over the roof is seen through it.
    cut(ellipse(-15, -21, 13, 12, 16), {
      colors: ["#4a5ad4", "#6a7ae8"],
      light: 1,
      cut: (x) => (x < -15 ? 0 : 1),
      lead: 4,
    })
  },
}
