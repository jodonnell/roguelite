import { ICE, slimEdge } from "../glass/edges"
import type { Shape } from "../glass/paintPart"

/**
 * The slim edge on top of what stands in a room and can be stood on, from one x to
 * another. One can drop through all of it, as through a platform.
 */
export const lip = (left: number, right: number, y = 1): Shape => ({
  points: slimEdge(left, right, y),
  colors: ICE,
  isSharp: true,
  light: 1,
  outer: 4,
  cut: (x) => Math.floor((x - left) / 90),
})
