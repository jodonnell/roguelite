import type { Shape } from "../glass/paintPart"
import { box } from "../things/shapes"

/** The bright gold on top of all that can be stood on, from one x to another. */
export const lip = (left: number, right: number, y = 1): Shape => ({
  points: box(left, y, right - left, 14),
  colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
  isSharp: true,
  light: 1.02,
  outer: 5,
  cut: (x) => Math.floor((x - left) / 58),
})
