import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A spoon that is full to its brim. */
export const oneMoreSpoonful = emblem((cut) => {
  cut(limb([44, -44, 2, 6], [6, 4]), {
    colors: ["#e8f0fa", "#bcd0e8"],
    light: 1.1,
    cut: (x) => (x > 24 ? 0 : 1),
  })
  cut(ellipse(-14, 20, 30, 24, 22), { colors: ["#d4e4f4"], light: 1.05 })
  cut([-40, 14, -28, -6, -12, 0, 2, -8, 12, 14, 0, 28, -26, 30], {
    colors: ["#8ae08a", "#b4f0a0"],
    light: 1.25,
    isSoft: true,
    cut: (x, y) => (x + y * 1.4 < -6 ? 1 : 0),
  })
})
