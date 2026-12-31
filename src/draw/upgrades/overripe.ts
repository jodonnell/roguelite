import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A plum that has just burst, with its seeds on their way. */
export const overripe = emblem((cut) => {
  cut(ellipse(0, 8, 33, 34, 24), {
    colors: ["#a04ac8", "#b85ae0", "#8a3ab0"],
    light: 1,
    cut: (x, y) => (x * 0.5 + y < -6 ? 1 : x > 8 ? 2 : 0),
  })
  cut(
    [-10, -20, 0, -4, 14, -16, 10, 6, 22, 16, 2, 22, -6, 36, -10, 14, -24, 6],
    {
      colors: ["#ffd06a", "#ffb84a"],
      light: 1.4,
      cut: (x, y) => (Math.hypot(x, y - 8) < 9 ? 0 : 1),
    },
  )
  cut(limb([0, -24, 6, -44], [4, 3]), { colors: ["#8a6a3a"], light: 0.9 })
  cut([6, -40, 26, -48, 34, -34, 16, -30], {
    colors: ["#7ad05a"],
    light: 1.05,
    isSoft: true,
  })
  for (const [x, y] of [
    [-40, -22],
    [40, -6],
    [-42, 34],
    [38, 40],
  ]) {
    cut(ellipse(x, y, 6, 7, 10), { colors: ["#fff2b8"], light: 1.4, lead: 3 })
  }
})
