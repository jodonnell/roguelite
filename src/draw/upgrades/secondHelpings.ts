import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import type { Emblem } from "./emblem"

/** A firefly at table, with a plate that is empty already. */
export const secondHelpings: Emblem = {
  feather: ["#a04ab8", "#b45ecc", "#8a3aa2"],
  draw(cut) {
    cut(ellipse(0, 30, 45, 15), {
      colors: ["#f4f0ff", "#dfe4fa", "#cdd4f0"],
      light: 1,
      cut: fan(0, 30, 7),
    })
    cut(ellipse(0, 28, 25, 7), { colors: ["#a8b4e0"], light: 0.95, lead: 3.4 })
    for (const side of [-1, 1]) {
      cut(
        [0, -14, side * 20, -46, side * 40, -38, side * 34, -16, side * 10, -4],
        {
          colors: ["#d8fff0", "#b8f0e0"],
          light: 1.05,
          cut: (x, y) => (y + Math.abs(x) * 0.4 < -18 ? 0 : 1),
          isSoft: true,
          lead: 4,
        },
      )
    }
    cut(ellipse(0, 6, 17, 20, 18), {
      colors: ["#e4ff7a", "#c8f04a"],
      light: 1.4,
      cut: (_, y) => (y < 8 ? 0 : 1),
    })
    cut(ellipse(0, -18, 12, 11, 14), { colors: ["#6a9a34"], light: 0.95 })
    for (const x of [-5, 5]) {
      cut(ellipse(x, -19, 4, 5, 10), {
        colors: ["#fffbe8"],
        light: 1.35,
        lead: 2,
      })
    }
    cut(limb([39, 20, 41, -12], [3, 4]), {
      colors: ["#ffd45a"],
      light: 1.1,
      lead: 3.4,
    })
    cut(ellipse(41, -20, 7, 10, 12), {
      colors: ["#ffd45a"],
      light: 1.1,
      lead: 3.4,
    })
  },
}
