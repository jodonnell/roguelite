import { ellipse, limb } from "@/src/draw/glass/shapes"
import { fan } from "@/src/draw/glass/cuts"
import type { Emblem } from "./emblem"

/** A cup of the good set, with a blue bird on it, and a piece out of it. */
export const goodChina: Emblem = {
  feather: ["#4a7ad0", "#6090e2", "#3a64b4"],
  draw(cut) {
    const white = { colors: ["#f4f8ff", "#dfe8fa", "#ffffff"], light: 1.08 }
    cut(ellipse(-2, 36, 44, 10, 24), { ...white, cut: fan(-2, 36, 8) })
    cut(limb([24, -14, 44, -14, 42, 10, 18, 18], [4.5, 5, 5, 4]), white)
    cut(
      [
        -36, -22, -12, -20, -6, -8, 2, -19, 10, -11, 14, -21, 32, -22, 28, 10,
        16, 30, -18, 30, -31, 10,
      ],
      { ...white, cut: fan(-2, -30, 9, [40]), inner: 2.4 },
    )
    cut([-22, 6, -8, 0, 0, -6, 8, 2, 20, 2, 8, 11, 0, 18, -8, 10], {
      colors: ["#3f62d4", "#5a80f0"],
      light: 1,
      cut: (x) => (x < 0 ? 0 : 1),
      lead: 3.4,
    })
    // What is missing flies off.
    cut([-6, -46, 8, -40, 0, -26], { ...white, lead: 4 })
    cut([18, -48, 28, -40, 16, -34], {
      colors: ["#5a80f0"],
      light: 1.1,
      lead: 4,
    })
  },
}
