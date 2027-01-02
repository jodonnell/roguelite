import { line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { strips } from "../glass/cuts"

/*
 * Out of his sleeves come two odd mittens, which somebody lost in him long ago. They point
 * to the left, and their wrist is at the middle. One that is about to do harm is red.
 */

type Wool = Readonly<{
  colors: readonly string[]
  deep: string
  high: string
  thread: `#${string}`
}>

const CREAM: Wool = {
  colors: ["#f0d8a0", "#e6ca8c"],
  deep: "#8a5470",
  high: "#fff6c8",
  thread: "#3f8a88",
}
const SEA: Wool = {
  colors: ["#7cc4b8", "#6cb4ac"],
  deep: "#2c4a80",
  high: "#e0ffd0",
  thread: "#f0d8a0",
}
const RED: Wool = {
  colors: ["#f04a2c", "#e03c28"],
  deep: "#7a1430",
  high: "#ffc890",
  thread: "#ffb070",
}

/** All of it but the thumb: a flat palm, with fingers that have only one place to be. */
const palmOf = ({ colors, deep, high, thread }: Wool): Glass => [
  {
    points: [
      16, -30, -14, -40, -48, -39, -74, -25, -82, 0, -73, 24, -46, 38, -12, 38,
      16, 30,
    ],
    colors,
    light: 1.15,
    outer: 6,
    inner: 2.4,
    cut: strips(0.12, 46),
    painted: {
      deep,
      high,
      round: 24,
      hatch: 0.14,
      strokes: [
        // Ribs of wool, and a star that somebody knitted into it.
        ...[-22, -8, 7, 21].map((y) =>
          line([-70 + Math.abs(y) * 0.5, y * 0.8, -42, y, 8, y * 0.9], 2.2, {
            strength: 0.28,
          }),
        ),
        ...[0, 1.05, 2.1].map((turn) =>
          line(
            [
              -38 + Math.cos(turn) * 17,
              Math.sin(turn) * 17,
              -38,
              0,
              -38 - Math.cos(turn) * 17,
              -Math.sin(turn) * 17,
            ],
            5,
            { paint: thread },
          ),
        ),
        wash([-62, -24, -34, -33, -6, -32], 9, 0.5, "light"),
      ],
    },
  },
]

/** It turns about where it is sewn on. */
const thumbOf = ({ colors, deep, high }: Wool): Glass => [
  {
    points: [14, 8, 6, -16, -12, -34, -30, -36, -36, -22, -26, -6, -14, 10],
    colors: [colors[0]],
    light: 1.2,
    outer: 5,
    painted: {
      deep,
      high,
      round: 13,
      strokes: [
        line([-28, -28, -14, -18, 0, 2], 2, { strength: 0.3 }),
        spot(round(-24, -26, 5, 3.4), high as `#${string}`, { strength: 0.6 }),
      ],
    },
  },
]

export const mittens = [CREAM, SEA].map((wool) => ({
  palm: palmOf(wool),
  thumb: thumbOf(wool),
}))
export const redMitten = { palm: palmOf(RED), thumb: thumbOf(RED) }
