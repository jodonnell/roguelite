import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import type { Emblem } from "./emblem"

/** A full bowl, still steaming, that the spoon stands up in. */
export const porridge: Emblem = {
  feather: ["#e8743a", "#f08a4a", "#d85f3a"],
  draw(cut) {
    const steam = { colors: ["#f4f0ff"], light: 1, isSoft: true, lead: 3.4 }
    cut(limb([-20, -14, -26, -24, -17, -34, -23, -46], [3, 5, 5, 2]), steam)
    cut(limb([0, -16, -5, -26, 4, -36, -1, -48], [3, 5, 5, 2]), steam)
    cut(limb([16, -4, 34, -44], [4, 4]), {
      colors: ["#c98a4a"],
      light: 0.9,
      lead: 4,
    })
    cut(ellipse(0, -2, 42, 14), {
      colors: ["#ffe6b0", "#ffdb98"],
      light: 1.08,
      cut: fan(-6, 0, 5),
    })
    cut(
      [-44, 0, -30, 9, 0, 13, 30, 9, 44, 0, 38, 24, 20, 40, -20, 40, -38, 24],
      {
        colors: ["#2fa8b8", "#3fbcc4", "#2690a8"],
        light: 0.95,
        cut: strips(0, 23),
      },
    )
    cut([-17, 39, 17, 39, 21, 47, -21, 47], { colors: ["#ffc23e"], light: 1 })
  },
}
