import { along, line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"

/*
 * The youngest of the hen, from its side. Its feet are at 0, 0 and it looks to the right.
 * It is painted 92 high, and shown as large as it has grown.
 */

const DOWN = { deep: "#c07a3a", high: "#fffbe4" }
const HORN = { deep: "#a8581e", high: "#ffe0a0" }

/** Down lies in little hooks. */
const hooks = (from: readonly number[], count: number) =>
  along(from, count, (x, y) =>
    line([x - 5, y - 2, x, y + 4, x + 6, y - 1], 2.4, { strength: 0.55 }),
  )

export const leg: Glass = [
  {
    points: limb([0, -4, 1, 13], [4, 3.6]),
    colors: ["#f5a53a"],
    isSharp: true,
    outer: 4,
    painted: { ...HORN, round: 4 },
  },
  {
    points: [-9, 18, -1, 10, 6, 10, 17, 15, 17, 19],
    colors: ["#f5a53a"],
    isSharp: true,
    outer: 4,
    painted: { ...HORN, round: 4 },
  },
]

export const body: Glass = [
  {
    points: [
      -46, -52, -36, -40, -22, -52, 0, -64, 22, -58, 34, -38, 28, -18, 8, -8,
      -16, -10, -34, -22,
    ],
    colors: ["#ffe08a"],
    light: 1.18,
    outer: 5.5,
    painted: {
      ...DOWN,
      round: 26,
      depth: 0.5,
      strokes: [
        wash([-26, -20, 0, -13, 22, -24], 13, 0.35),
        ...hooks([-22, -30, -2, -22, 16, -26], 4),
      ],
    },
  },
]

/** It hangs from its shoulder at 0, 0. */
export const wing: Glass = [
  {
    points: [6, -8, 12, 4, 0, 15, -18, 17, -32, 10, -26, 3, -12, -8],
    colors: ["#f2bd5a", "#ffd47a"],
    light: 1.08,
    outer: 4.6,
    inner: 2.2,
    cut: (x) => (x < -9 ? 0 : 1),
    painted: {
      deep: "#9a5a34",
      high: "#fff0b8",
      round: 10,
      strokes: [line([-20, 11, -6, 9, 4, 3], 2.4, { strength: 0.6 })],
    },
  },
]

/** Its middle is at 0, 0. */
export const head: Glass = [
  {
    points: ellipse(0, 0, 25, 24, 18),
    colors: ["#ffe9a2"],
    light: 1.2,
    outer: 5,
    painted: {
      ...DOWN,
      round: 18,
      depth: 0.42,
      strokes: [wash([-16, 12, 0, 18, 12, 14], 9, 0.3)],
    },
  },
  {
    points: [17, -5, 38, 3, 18, 12],
    colors: ["#ff9f32", "#ffc05e"],
    isSharp: true,
    light: 1.25,
    outer: 4,
    inner: 2,
    cut: (_, y) => (y < 3 ? 1 : 0),
    painted: { ...HORN, round: 6 },
  },
  ...lampEye(
    {
      x: 8,
      y: -4,
      size: 8.5,
      color: "#ffb52e",
      high: "#fff2b0",
      inward: 1,
      dark: "#b8843e",
    },
    "wide",
  ),
]

/** What it wears on its head: a piece of its egg, a tuft, and then a comb like hers. */
const shell: Shape[] = [
  {
    points: [
      -25, -7, -24, -25, -10, -37, 8, -36, 21, -24, 22, -11, 12, -18, 5, -8, -4,
      -17, -13, -5, -18, -13,
    ],
    colors: ["#e8dcf4", "#f8f0ff"],
    isSharp: true,
    light: 1.1,
    outer: 4.6,
    inner: 2,
    cut: (x, y) => (x + y * 0.4 < -14 ? 0 : 1),
    painted: { deep: "#8a72b8", high: "#ffffff", round: 12 },
  },
]
const tuft: Shape[] = [
  [-8, -20, -18, -36],
  [0, -22, -3, -43],
  [7, -21, 13, -36],
].map(([x, y, toX, toY]) => ({
  points: limb([x, y, (x + toX) / 2 - 2, (y + toY) / 2, toX, toY], [6, 5, 2]),
  colors: ["#ffd46a"],
  light: 1.2,
  outer: 4,
  painted: { ...DOWN, round: 5 },
}))
const comb = (high: number): Shape[] => [
  {
    points: [
      -20,
      -14,
      -28,
      -20 - high * 0.6,
      -13,
      -24 - high * 0.3,
      -6,
      -24 - high,
      4,
      -24 - high * 0.35,
      15,
      -22 - high * 0.75,
      17,
      -17,
      0,
      -21,
    ],
    colors: ["#e8864e"],
    isSharp: true,
    light: 1.12,
    outer: 4.4,
    painted: { deep: "#a03a5a", high: "#ffc88a", round: 9 },
  },
]
/** One for each size. */
export const crowns: readonly Glass[] = [shell, tuft, comb(13), comb(22)]

/** The tail that it gets last: her feathers, in all of her colors. */
export const tail: Glass = (
  [
    [-82, -44, "#2aa8b4", "#0f5a78", "#a0fff0"],
    [-88, -66, "#8258dc", "#3f2888", "#d0b8ff"],
    [-80, -88, "#3f78e0", "#23408c", "#b0d8ff"],
    [-62, -104, "#d060c4", "#7a2a80", "#ffc0f0"],
  ] as const
).map(([x, y, color, deep, high]) => ({
  points: limb([-26, -42, (x - 26) / 2, (y - 42) / 2 - 8, x, y], [6, 10, 11]),
  colors: [color],
  light: 1.1,
  outer: 5,
  painted: {
    deep,
    high,
    round: 9,
    strokes: [line([-28, -44, (x - 26) / 2, (y - 42) / 2 - 8, x, y], 2.6)],
  },
}))
