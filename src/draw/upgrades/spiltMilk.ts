import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A jug that lies on its side, and what was in it. */
export const spiltMilk = emblem((cut) => {
  cut([-46, 26, -24, 14, 10, 18, 30, 12, 47, 26, 36, 42, 4, 47, -30, 44], {
    colors: ["#fffdf4", "#e4f0ff"],
    light: 1.25,
    cut: (x, y) => (x * 0.4 + y > 34 ? 1 : 0),
    isSoft: true,
  })
  cut([-28, -30, 14, -40, 34, -22, 32, 6, 12, 20, -30, 10, -46, 14, -38, -8], {
    colors: ["#5aa8e0", "#7ac4f0"],
    light: 1.05,
    isSoft: true,
    cut: (x) => (x < -20 ? 1 : 0),
  })
  cut(ellipse(38, -12, 11, 15, 14), { colors: ["#4a8ac8"], light: 0.95 })
  cut(ellipse(38, -12, 5, 8, 12), { colors: ["#22306a"], light: 0.6, lead: 2 })
  cut([-26, 6, -8, 14, -16, 30, -34, 28, -42, 14], {
    colors: ["#ffffff"],
    light: 1.4,
    isSoft: true,
  })
})
