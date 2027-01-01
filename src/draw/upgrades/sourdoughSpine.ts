import { wash } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A loaf that has risen to the occasion, and stands up straight. */
export const sourdoughSpine = emblem((cut) => {
  cut(ellipse(0, 0, 32, 47, 30), {
    colors: ["#d08a42", "#e09c52", "#bc7834"],
    light: 0.95,
    cut: fan(0, 6, 7, [30]),
    strokes: [
      [-20, -24],
      [21, -20],
      [-24, 12],
      [25, 10],
      [-14, 32],
      [15, 33],
    ].map(([x, y]) => wash([x - 3, y + 3, x + 3, y - 3], 5, 0.6, "#fff6e0")),
  })
  const crumb = { colors: ["#fff0cc"], light: 1.15, lead: 3.8, isSoft: true }
  for (const [y, wide] of [
    [-30, 13],
    [-14, 20],
    [3, 23],
    [20, 20],
    [34, 12],
  ]) {
    cut([-wide, y + 5, 0, y - 6, wide, y + 5, 0, y + 3], crumb)
  }
  cut(limb([0, -34, 0, 36], [3, 3]), {
    colors: ["#ffe0a0"],
    light: 1.1,
    lead: 3.4,
  })
})
