import { strips } from "./cuts"
import { type Points } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * One rule for all that can be stood on, wherever it is. What is solid has a thick
 * edge of gold that lies on a heavy dark body. What one can drop through, and jump up
 * through, is a slim comb of ice: nothing bright is below it, and between its teeth one
 * sees the wall. Nothing else in a room has an edge like one of these.
 */

export const LIP_TOP = 2
/** The gold on what is solid. */
export const LIP_HEIGHT = 17
export const LIP = {
  colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
  light: 1.02,
  unlit: 1,
  inner: 3.2,
  lead: 5,
  even: 0.4,
}

const SLIM = 9
const DROP = { apart: 40, wide: 15, long: 14 }
/** The ice on what isn't. */
export const ICE = ["#c9ecff", "#e2f6ff", "#b4e0fb"]
const BLUE_INK = ["#1a3cb0", "#2044be", "#1635a0"]
/** Whether the room that one is in is light paper, for what is painted while one plays. */
let onPaper = false
export const standOnPaper = (isSo: boolean) => {
  onPaper = isSo
}
export const isOnPaper = () => onPaper
export const combNow = () => (onPaper ? BLUE_INK[0] : ICE[1])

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
  /** On light paper the same comb is of blue ink. */
  isPaper = false,
) =>
  cut(slimEdge(left, right, y + LIP_TOP), {
    colors: isPaper ? BLUE_INK : ICE,
    light: isPaper ? 0.46 : 1,
    unlit: 1,
    inner: isPaper ? 0.8 : 2.4,
    lead: isPaper ? 6 : 4,
    even: 0.4,
    cut: strips(0, DROP.apart * 3),
  })

/** So far down go the pegs that show what a ledge is made of. */
const PEG = { apart: DROP.apart * 2, wide: 17, long: 30 }

/** What is left of the front of a ledge: pegs of its own stuff, with the wall between. */
export const cutPegs = (
  cut: Cutter,
  left: number,
  right: number,
  y: number,
  colors: readonly string[],
) => {
  const count = Math.max(2, Math.round((right - left) / PEG.apart))
  for (let i = 0; i < count; i += 1) {
    // Under every other tooth of the comb
    const x = left + ((i + 0.25) * (right - left)) / count
    cut(
      [
        x - PEG.wide / 2,
        y + 6,
        x + PEG.wide / 2,
        y + 6,
        x + PEG.wide / 2 - 3,
        y + PEG.long,
        x - PEG.wide / 2 + 3,
        y + PEG.long,
      ],
      { colors, light: 0.52, unlit: 0.74, lead: 3.4 },
    )
  }
}
