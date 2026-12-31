import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A hem with a thread in it that somebody is about to pull. */
export const looseStitch = emblem((cut) => {
  cut([-48, -8, 26, -18, 34, 26, 14, 34, 4, 22, -12, 36, -26, 24, -44, 34], {
    colors: ["#7a8ae0", "#93a2f0"],
    light: 0.95,
    cut: (_, y) => (y < 6 ? 0 : 1),
  })
  for (const x of [-38, -20, -2]) {
    cut(limb([x, 2, x + 11, 0], [3, 3]), {
      colors: ["#ffd45a"],
      light: 1.35,
      lead: 2.5,
    })
  }
  cut(limb([16, -2, 32, -20, 22, -36, 40, -44], [3, 3, 3, 2]), {
    colors: ["#ffd45a"],
    light: 1.35,
    isSoft: true,
    lead: 3,
  })
  cut(limb([-30, -44, 6, -28], [2, 4]), { colors: ["#eef6ff"], light: 1.3 })
  cut(ellipse(40, 40, 7, 7, 12), { colors: ["#ff9ad0"], light: 1.2 })
})
