import { box, limb, type Points, soften } from "../shapes"

/*
 * Large letters, drawn as a broad pen does: upright strokes are thick, and level ones
 * are thin. Each is 1 high, from 0 at its top, and its middle is at 0 from side to side.
 */

const THICK = 0.085
const THIN = 0.022

const stem = (x: number): Points[] => [
  box(x - THICK, 0.02, THICK * 2, 0.96),
  box(x - THICK * 1.9, 0, THICK * 3.8, 0.045),
  box(x - THICK * 1.9, 0.955, THICK * 3.8, 0.045),
]
const bar = (from: number, to: number, y: number): Points =>
  box(from, y - THIN, to - from, THIN * 2)
/** A stroke that leans, as thick from side to side as it says. */
const slant = (x: number, y: number, u: number, v: number, half: number) => [
  x - half,
  y,
  x + half,
  y,
  u + half,
  v,
  u - half,
  v,
]
/** A round stroke along some points, thicker where it goes down. */
const bow = (...points: readonly number[]): Points => {
  const last = points.length / 2 - 1
  const widths = Array.from({ length: last + 1 }, (_, i) => {
    const [a, b] = [Math.max(0, i - 1) * 2, Math.min(last, i + 1) * 2]
    const [x, y] = [points[b] - points[a], points[b + 1] - points[a + 1]]
    return THIN + (THICK - THIN) * (Math.abs(y) / (Math.hypot(x, y) || 1)) ** 2
  })
  return soften(limb(points, widths))
}
/** A piece of an oval, from one turn to another. */
const round = (
  [x, y, a, b]: readonly [number, number, number, number],
  from: number,
  to: number,
): Points => {
  const count = 18
  return bow(
    ...Array.from({ length: count + 1 }, (_, i) => {
      const turn = (from + ((to - from) * i) / count) * Math.PI
      return [x + Math.cos(turn) * a, y + Math.sin(turn) * b]
    }).flat(),
  )
}
const serif = (x: number, y: number): Points => box(x - 0.13, y, 0.26, 0.045)

const LETTERS = {
  A: [
    slant(0, 0, 0.3, 0.98, THICK),
    slant(-0.02, 0, -0.32, 0.98, THIN),
    bar(-0.2, 0.2, 0.64),
    serif(-0.32, 0.955),
    serif(0.3, 0.955),
  ],
  B: [
    ...stem(-0.2),
    round([-0.02, 0.255, 0.22, 0.235], -0.5, 0.5),
    round([0, 0.73, 0.27, 0.25], -0.5, 0.5),
    bar(-0.2, 0, 0.02),
    bar(-0.2, 0, 0.485),
    bar(-0.2, 0, 0.98),
  ],
  E: [
    ...stem(-0.16),
    bar(-0.16, 0.26, 0.022),
    bar(-0.16, 0.16, 0.48),
    bar(-0.16, 0.28, 0.978),
    slant(0.26, 0, 0.26, 0.2, THIN),
    slant(0.28, 0.78, 0.28, 1, THIN),
  ],
  G: [
    round([0, 0.5, 0.36, 0.48], 0.2, 1.8),
    box(0.2, 0.55, THICK * 2, 0.36),
    serif(0.28, 0.53),
  ],
  N: [
    slant(-0.3, 0, -0.3, 1, THIN),
    slant(0.3, 0, 0.3, 1, THIN),
    slant(-0.27, 0, 0.26, 1, THICK),
    serif(-0.33, 0),
    serif(-0.3, 0.955),
    serif(0.3, 0),
  ],
  O: [round([0, 0.5, 0.36, 0.48], 0, 1.02), round([0, 0.5, 0.36, 0.48], 1, 2)],
  R: [
    ...stem(-0.2),
    round([-0.02, 0.27, 0.24, 0.25], -0.5, 0.5),
    bar(-0.2, 0, 0.02),
    bar(-0.2, 0, 0.52),
    slant(0, 0.52, 0.28, 0.98, THICK),
    serif(0.3, 0.955),
  ],
  S: [
    bow(
      0.25,
      0.22,
      0.17,
      0.07,
      0,
      0.02,
      -0.18,
      0.09,
      -0.24,
      0.25,
      -0.12,
      0.4,
      0.1,
      0.55,
      0.22,
      0.7,
      0.17,
      0.89,
      0,
      0.98,
      -0.18,
      0.93,
      -0.28,
      0.75,
    ),
  ],
  "1": [...stem(0), slant(-0.06, 0.02, -0.2, 0.16, 0.05)],
  "3": [
    round([0, 0.25, 0.21, 0.23], -0.85, 0.5),
    round([0, 0.73, 0.25, 0.25], -0.5, 0.85),
  ],
  "?": [
    bow(
      -0.24,
      0.24,
      -0.2,
      0.08,
      0,
      0.02,
      0.2,
      0.1,
      0.24,
      0.27,
      0.13,
      0.43,
      0.02,
      0.55,
      0,
      0.72,
    ),
    box(-THICK, 0.84, THICK * 2, 0.16),
  ],
} satisfies Record<string, readonly Points[]>
export type Letter = keyof typeof LETTERS
export const letterNames = Object.keys(LETTERS) as Letter[]

/** All strokes of a letter so high, by the middle of it. */
export const letter = (
  name: Letter,
  x: number,
  y: number,
  high: number,
): Points[] =>
  LETTERS[name].map((stroke) =>
    stroke.map((value, i) =>
      i % 2 ? y + (value - 0.5) * high : x + value * high,
    ),
  )
