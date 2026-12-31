import { line, wash } from "../../glass/brush"
import type { Glass, Shape } from "../../glass/paintPart"
import { oval } from "../../things/shapes"

const BRASS = { deep: "#7a3048", high: "#fff0a0" }
const WAX = { deep: "#8a6ab0", high: "#fffbe4" }

const candle = (x: number, high: number): Shape[] => [
  {
    points: [
      x,
      high - 32,
      x + 8,
      high - 15,
      x + 6,
      high - 4,
      x - 6,
      high - 4,
      x - 8,
      high - 14,
    ],
    colors: ["#ffb52e"],
    light: 1.75,
    outer: 3.5,
    painted: { deep: "#ff9a2e", high: "#fffbd0", relief: 0.4 },
  },
  {
    points: [
      x - 8,
      high - 4,
      x + 8,
      high - 4,
      x + 8,
      high + 24,
      x - 8,
      high + 24,
    ],
    colors: ["#f4e8cc"],
    isSharp: true,
    light: 1.1,
    outer: 4,
    painted: { ...WAX, round: 6 },
  },
]
const drop = (x: number, y: number, long: number, color: string): Shape => ({
  points: [x, y, x + 7, y + long * 0.6, x, y + long, x - 7, y + long * 0.6],
  colors: [color],
  isSharp: true,
  light: 1.3,
  outer: 3.5,
  painted: { deep: "#3a5ac8", high: "#f4ffff", round: 5 },
})

/** It hangs from 0, -64, and its middle is at 0, 0. */
export const lampGlass: Glass = [
  {
    // What it hangs by.
    points: [
      -5, -66, 5, -66, 7, -30, 52, 6, 44, 14, 0, -14, -44, 14, -52, 6, -7, -30,
    ],
    colors: ["#d89a34"],
    isSharp: true,
    outer: 4.5,
    painted: { ...BRASS, round: 6 },
  },
  ...candle(-44, -22),
  ...candle(44, -22),
  drop(-36, 18, 30, "#9adcff"),
  drop(36, 18, 30, "#9adcff"),
  drop(-14, 22, 34, "#c8b4ff"),
  drop(14, 22, 34, "#c8b4ff"),
  {
    points: [
      -60, 4, -30, 0, 0, -2, 30, 0, 60, 4, 54, 20, 28, 27, 0, 29, -28, 27, -54,
      20,
    ],
    colors: ["#e8b03c"],
    light: 1.12,
    outer: 6,
    painted: {
      ...BRASS,
      round: 13,
      strokes: [
        line([-52, 11, 0, 7, 52, 11], 3, { width: [3] }),
        wash([-46, 19, 0, 24, 46, 19], 7, 0.5),
      ],
    },
  },
  ...candle(0, -18),
  {
    points: oval(0, -60, 9),
    colors: ["#d89a34"],
    outer: 4,
    painted: { ...BRASS, round: 7 },
  },
]
export const HANGS_BY = 64

/** It lies on its side in a hand, or in the ground, with its chain. */
export const lampAlong = (at: number): Glass =>
  lampGlass.map(({ points, painted, ...shape }) => ({
    ...shape,
    points: aside(points, at),
    painted: painted && {
      ...painted,
      strokes: painted.strokes?.map((stroke) => ({
        ...stroke,
        points: aside(stroke.points, at),
      })),
    },
  }))
const aside = (points: readonly number[], at: number) =>
  points.flatMap((value, i) => (i % 2 ? [] : [at + points[i + 1], -value]))

export const LINK = 20
export const linkGlass: Glass = [
  {
    points: oval(0, 0, 14, 7, 10),
    colors: ["#d89a34"],
    outer: 4,
    painted: {
      ...BRASS,
      round: 5,
      strokes: [line([-7, 0, 0, 0, 7, 0], 5, { width: [5], strength: 1 })],
    },
  },
]
