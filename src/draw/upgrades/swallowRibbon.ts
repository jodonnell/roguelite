import { limb } from "@/src/draw/glass/shapes"
import { strips } from "@/src/draw/glass/cuts"
import type { Emblem } from "./emblem"

/** A swallow, off with somebody's ribbon. */
export const swallowRibbon: Emblem = {
  feather: ["#e0588e", "#ec6ea0", "#c84880"],
  draw(cut) {
    const blue = { colors: ["#3f62d4", "#5478e4", "#3450b8"], light: 0.95 }
    cut(limb([12, -2, -6, 20, -26, 14, -30, 34, -48, 40], [4, 7, 7, 7, 3]), {
      colors: ["#ff6a9a", "#ff86ac"],
      light: 1.05,
      cut: strips(0.4, 19),
      isSoft: true,
    })
    cut([-12, -4, -48, -20, -30, -8, -46, 2, -10, 8], blue)
    cut([-6, -2, -26, -46, 14, -18, 14, 0], { ...blue, cut: strips(1, 20) })
    cut([4, 4, 4, 46, 26, 12, 22, -2], { ...blue, cut: strips(-1, 20) })
    cut([-16, 0, 4, -12, 26, -18, 38, -12, 34, 0, 18, 10, -4, 10], {
      colors: ["#4a6ede", "#3f62d4"],
      light: 0.95,
      cut: (x) => (x < 8 ? 0 : 1),
      isSoft: true,
    })
    cut([22, -4, 36, -8, 34, 1, 22, 8], {
      colors: ["#ff8a5a"],
      light: 1.05,
      lead: 3.4,
    })
    cut([36, -13, 49, -9, 36, -5], {
      colors: ["#ffd04a"],
      light: 1.05,
      lead: 3.4,
    })
  },
}
