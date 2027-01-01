import { line } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A glove that waves so fast that it leaves its rings behind. */
export const nimbleWrists = emblem((cut) => {
  const leather = { colors: ["#f0a04a", "#ffb45a", "#e08c3c"], light: 1 }
  for (const [x, y, tipX, tipY] of [
    [-13, -8, -28, -38],
    [-3, -12, -8, -47],
    [8, -10, 13, -45],
    [16, -4, 31, -34],
  ]) {
    cut(limb([x, y, tipX, tipY], [8, 7]), leather)
  }
  cut(limb([-14, 14, -30, 4, -43, -10], [9, 8, 6]), leather)
  cut([-20, -12, 0, -18, 22, -8, 20, 16, 12, 28, -10, 28, -20, 14], {
    ...leather,
    cut: strips(1.1, 24),
    strokes: [
      // Three seams on its back, as on gloves for church
      line([-9, -8, -8, 2, -4, 10], 2.6, { paint: "#7a3a24" }),
      line([1, -12, 2, -2, 3, 9], 2.6, { paint: "#7a3a24" }),
      line([11, -9, 11, 0, 9, 9], 2.6, { paint: "#7a3a24" }),
    ],
    isSoft: true,
  })
  const ring = { colors: ["#ffe27a", "#ffd04a"], light: 1.1, lead: 4 }
  cut(ellipse(1, 28, 25, 8), ring)
  cut(ellipse(1, 41, 30, 8), { ...ring, colors: ["#7ae4d4", "#54ccc4"] })
})
