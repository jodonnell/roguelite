import { bricks } from "@/src/draw/glass/cuts"
import { box, ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A box with a label, and what nobody ever came back for. */
export const lostProperty = emblem((cut) => {
  // An umbrella, a glove and a horn stick out.
  cut(limb([-24, 10, -32, -34, -22, -44, -14, -34], [4, 4, 4, 3]), {
    colors: ["#ffc23e"],
    light: 1.05,
    isSoft: true,
  })
  cut([-6, 8, -8, -20, -2, -34, 6, -20, 12, -32, 17, -14, 14, 8], {
    colors: ["#7ae0a0"],
    light: 1.05,
    isSoft: true,
  })
  cut(ellipse(32, -20, 13, 15, 14), { colors: ["#ffe08a"], light: 1.3 })
  cut(limb([30, -8, 26, 8], [4, 4]), { colors: ["#ffc23e"], light: 1 })
  cut(box(-46, 4, 92, 42), {
    colors: ["#9a6ad8", "#8a5ac8", "#a87ae4"],
    light: 0.95,
    cut: bricks(31, 21),
  })
  cut(box(-22, 16, 44, 18), { colors: ["#fff6dc"], light: 1.2, lead: 3 })
  cut([-3, 20, 5, 20, 5, 26, 0, 30, -3, 26], {
    colors: ["#5a3a90"],
    light: 0.6,
    lead: 1.5,
  })
})
