import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A hammer that is far too large for its handle. */
export const heavyHandle = emblem((cut) => {
  cut(limb([-30, 42, 8, -14], [7, 6]), {
    colors: ["#a8683a", "#c98a4a"],
    light: 0.9,
    cut: strips(-0.98, 14),
  })
  cut([-24, -32, 2, -48, 44, 4, 18, 20], {
    colors: ["#b4c4e4", "#dfe8f6", "#8ea2cc"],
    light: 1.05,
    cut: strips(0.89, 22),
  })
  cut(ellipse(-32, 43, 8, 8, 12), { colors: ["#ffc93c"], light: 1.1, lead: 4 })
})
