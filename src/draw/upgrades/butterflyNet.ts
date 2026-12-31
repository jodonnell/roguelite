import { bricks } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A net, with something in it that was meant to hurt. */
export const butterflyNet = emblem((cut) => {
  cut(limb([44, 46, 8, 6], [5, 4]), { colors: ["#d8925a"], light: 1 })
  cut([-44, -14, -30, -40, 2, -44, 18, -22, 6, 8, -20, 24, -44, 20], {
    colors: ["#d4f4f0", "#a4e0dc", "#ecfffa"],
    light: 0.9,
    cut: bricks(15, 15),
    isSoft: true,
    inner: 2,
  })
  cut(ellipse(-20, -8, 13, 13, 14), { colors: ["#ffd45a"], light: 1.45 })
  cut(limb([-42, -22, -20, -44, 8, -40, 20, -14], [4, 5, 5, 4]), {
    colors: ["#ffc23e"],
    light: 1.05,
    isSoft: true,
  })
})
