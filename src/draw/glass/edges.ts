import { strips } from "./cuts"
import { type Points } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * One rule for all that can be stood on, wherever it is. What is solid has a thick
 * edge of gold that lies on stone. What one can drop through, and jump up through,
 * has a slim edge of ice with a fringe of tabs below it, between which one sees.
 */

export const LIP_TOP = 2
/** The gold on what is solid. */
export const LIP_HEIGHT = 17
export const LIP = {
  colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
  light: 1.02,
  unlit: 0.86,
  inner: 3.2,
  lead: 5,
  even: 0.4,
}

const SLIM = 8
const DROP = { apart: 32, wide: 15, long: 11 }
/** The ice on what isn't. */
export const ICE = ["#c9ecff", "#e2f6ff", "#b4e0fb"]

/** The slim edge from one x to another, with its fringe, all of one piece. */
export const slimEdge = (left: number, right: number, y: number): Points => {
  const points = [left, y, right, y, right, y + SLIM]
  const count = Math.max(1, Math.round((right - left) / DROP.apart))
  const half = DROP.wide / 2
  for (let i = count - 1; i >= 0; i -= 1) {
    const x = left + ((i + 0.5) * (right - left)) / count
    const top = y + SLIM
    // Blunt, as what is sharp hurts.
    points.push(x + half, top, x + half, top + DROP.long * 0.6)
    points.push(x + half * 0.5, top + DROP.long)
    points.push(x - half * 0.5, top + DROP.long)
    points.push(x - half, top + DROP.long * 0.6, x - half, top)
  }
  return [...points, left, y + SLIM]
}

export const cutSlimEdge = (
  cut: Cutter,
  left: number,
  right: number,
  y: number,
) =>
  cut(slimEdge(left, right, y + LIP_TOP), {
    colors: ICE,
    light: 0.96,
    unlit: 0.86,
    inner: 2.4,
    lead: 4,
    even: 0.4,
    cut: strips(0, DROP.apart * 3),
  })
