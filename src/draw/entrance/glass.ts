import { line, ring, wash } from "../glass/brush"
import { fan, strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { arch, box, ellipse, type Points } from "../glass/shapes"
import { DOOR, FAN, fanPane } from "./places"

/* The glass that is laid over the front hall: its door, its panes and its money jar. */

const LEAF = { wide: DOOR.wide / 2, high: DOOR.foot - DOOR.spring - 12 }
const BRASS = { deep: "#8a3a2c", high: "#fff0a0", round: 6 }

/** One leaf of the front door, hung up at 0, 0, which is its upper corner at the hinge. */
export const leaf: Glass = [
  {
    points: box(0, 0, LEAF.wide, LEAF.high),
    colors: ["#2f6f86", "#2a6580", "#367a8e"],
    isSharp: true,
    light: 0.9,
    outer: 6,
    inner: 2.6,
    cut: strips(0, 56),
    painted: { deep: "#1c2458", high: "#a8e0d8", round: 10, hatch: 0.12 },
  },
  // The evening comes through it above, and below it is solid.
  {
    points: arch(LEAF.wide / 2 + 2, 206, 116, 180),
    colors: ["#ff9f5a", "#ffb866", "#f0876a", "#ffc878"],
    isSharp: true,
    light: 1.35,
    outer: 6,
    inner: 3,
    cut: fan(LEAF.wide / 2 + 2, 206, 12, [80, 140]),
    painted: { deep: "#a03a60", high: "#fff0b8", round: 14 },
  },
  {
    points: box(LEAF.wide / 2 - 56, 246, 116, 156),
    colors: ["#265a78", "#2c6480"],
    isSharp: true,
    light: 0.84,
    outer: 5,
    inner: 2.4,
    cut: strips(0.7, 60),
    painted: {
      deep: "#1c2458",
      high: "#8cd0d0",
      round: 8,
      strokes: [
        line([LEAF.wide / 2 - 40, 262, LEAF.wide / 2 + 42, 262], 3, {
          paint: "light",
        }),
      ],
    },
  },
  {
    points: ring(LEAF.wide - 19, 226, 12, 12).slice(0, 24),
    colors: ["#ffc84a"],
    light: 1.4,
    outer: 4,
    painted: BRASS,
  },
]

/** What each lord's pane is lit with, and his sign on it, around 0, 0. */
const LORDS: readonly Readonly<{
  colors: readonly string[]
  deep: string
  sign: readonly Points[]
}>[] = [
  {
    colors: ["#ffb63c", "#ffc858"],
    deep: "#b0482c",
    // A bell
    sign: [
      [-20, 14, -13, -2, -10, -17, 0, -22, 10, -17, 13, -2, 20, 14],
      ellipse(0, 20, 6, 5, 10),
    ],
  },
  {
    colors: ["#58c8c0", "#74d8cc"],
    deep: "#245a98",
    // Three pipes of an organ
    sign: [box(-18, -8, 9, 28), box(-4.5, -22, 9, 42), box(9, -14, 9, 34)],
  },
  {
    colors: ["#f090b8", "#f8a8c4"],
    deep: "#8c3a88",
    // A feather
    sign: [[-3, 24, -11, 4, -8, -14, 5, -25, 12, -8, 9, 8, 1, 24]],
  },
  {
    colors: ["#b8c8ff", "#ccd8ff"],
    deep: "#5a58b8",
    // The moon that used to hang there
    sign: [[6, -21, -12, -14, -18, 2, -9, 17, 9, 20, -1, 9, -4, -2, -1, -13]],
  },
  {
    colors: ["#a8dc78", "#bce88c"],
    deep: "#2f7868",
    // A nib
    sign: [[0, 24, -12, 2, -8, -20, 8, -20, 12, 2]],
  },
]

const middleOf = (i: number) => {
  const turn = Math.PI * (1 + (i + 0.5) / FAN.panes)
  const far = (FAN.inner + FAN.outer) / 2 + 5
  return { x: Math.cos(turn) * far, y: Math.sin(turn) * far }
}

/** The pane of a lord who was beaten, around the middle of the window. */
export const lordPanes: readonly Glass[] = LORDS.map(
  ({ colors, deep, sign }, i) => {
    const { x, y } = middleOf(i)
    const pane: Shape = {
      points: fanPane(i, 2).map((at, k) => at - (k % 2 ? FAN.y : FAN.x)),
      colors,
      isSharp: true,
      light: 1.5,
      outer: 5,
      inner: 2.4,
      cut: fan(0, 0, 30, [112]),
      painted: { deep, high: "#fff6d0", round: 16 },
    }
    return [
      pane,
      ...sign.map((points): Shape => ({
        points: points.map((at, k) => at * 0.94 + (k % 2 ? y : x)),
        colors: ["#2a1c50"],
        isSharp: true,
        light: 0.5,
        outer: 2,
      })),
    ]
  },
)


/** The empty jar, standing at 0, 0, and the lid on it. */
export const jar: Glass = [
  {
    points: [
      -30, 0, -34, -20, -34, -58, -24, -76, 24, -76, 34, -58, 34, -20, 30, 0,
    ],
    colors: ["#5a78b8", "#6484c0"],
    light: 0.62,
    outer: 5,
    inner: 2,
    cut: (x) => (x < 12 ? 0 : 1),
    painted: {
      deep: "#2a2c70",
      high: "#d8f0ff",
      round: 12,
      strokes: [
        wash([-24, -58, -25, -18], 6, 0.7, "#e0f4ff"),
        line([24, -60, 27, -34], 3, { paint: "light" }),
      ],
    },
  },
  {
    points: box(-26, -88, 52, 14),
    colors: ["#c8923c"],
    isSharp: true,
    light: 1,
    outer: 4,
    painted: BRASS,
  },
]

/** How high the coins can lie in it, and how many rows of them there are then. */
const ROWS = 7
const ROW = 8.6
/** The coins in the jar: the first rows of them, for each number of rows. */
export const coins: readonly Glass[] = Array.from({ length: ROWS }, (_, most) =>
  Array.from({ length: most + 1 }, (__, row) => {
    const isOdd = row % 2 === 1
    const spots = isOdd ? [-16, 0, 16] : [-20, -7, 7, 20]
    return spots.map((x, i): Shape => ({
      points: ellipse(x, -9 - row * ROW, 11, 6.4, 14),
      colors: [(row + i) % 3 === 0 ? "#ffe07a" : "#ffc23e"],
      light: 1.35,
      outer: 2.4,
      painted: BRASS,
    }))
  }).flat(),
)
