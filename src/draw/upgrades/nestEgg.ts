import { strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A nest with a golden egg in it, and a spoon that isn't the magpie's. */
export const nestEgg = emblem((cut) => {
  cut([20, -46, 30, -44, 24, -10, 14, -12], { colors: ["#dcecfa"], light: 1.2 })
  cut(ellipse(27, -38, 9, 11, 14), { colors: ["#f0f8ff"], light: 1.3 })
  cut(ellipse(-8, -6, 21, 27, 20), {
    colors: ["#ffcf4a", "#ffe69a"],
    light: 1.35,
    cut: (x, y) => (x + y * 0.5 < -20 ? 1 : 0),
  })
  cut([-47, 4, -20, 12, 14, 12, 47, 2, 36, 34, 10, 47, -16, 47, -38, 32], {
    colors: ["#a8743e", "#c08a4a", "#8a5c34"],
    light: 0.95,
    cut: strips(0.35, 11),
    isSoft: true,
  })
})
