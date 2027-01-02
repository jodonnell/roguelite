import { alongLines, line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"

/*
 * Out of his sleeves come two odd mittens, which somebody lost in him long ago. They point
 * to the left, with the wrist at 0, 0 and the inside of the hand below. Each bends along its
 * fingers, so that it can gape and cock back, and makes a fist.
 */

type Wool = Readonly<{
  colors: readonly string[]
  deep: string
  high: string
  thread: `#${string}`
  /** The light that swells in it as it is about to come. */
  light: string
}>

const MARIGOLD: Wool = {
  colors: ["#ee9c34", "#e28a28", "#f4aa44"],
  deep: "#8a3050",
  high: "#ffe08c",
  thread: "#fff2cc",
  light: "#ffc870",
}
const ROSE: Wool = {
  colors: ["#e07aa4", "#d26a96", "#ea8cb0"],
  deep: "#5c2470",
  high: "#ffd0dc",
  thread: "#fff0d4",
  light: "#ffb0dc",
}

/** From the tips of its fingers to its wrist, and where that is, as it lies straight. */
export const MITT_LONG = 184
export const WRIST = 158
export const THUMB = { x: -34, y: 30 }

/** Ribs of wool across a part, each a soft bow. */
const ribs = (from: number, to: number, high: number, bow: number) =>
  Array.from({ length: Math.round(Math.abs(to - from) / 11) }, (_, i) => {
    const x = from + Math.sign(to - from) * (6 + i * 11)
    return line([x, -high, x - bow, 0, x, high], 2.2, { strength: 0.26 })
  })

const star = (x: number, y: number, far: number, thread: `#${string}`) => [
  ...[0.26, 1.31, 2.36].map((turn) =>
    line(
      [
        x + Math.cos(turn) * far,
        y + Math.sin(turn) * far,
        x,
        y,
        x - Math.cos(turn) * far,
        y - Math.sin(turn) * far,
      ],
      far * 0.34,
      { paint: thread },
    ),
  ),
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const turn = 0.78 + (i * Math.PI) / 3
    return spot(
      round(
        x + Math.cos(turn) * far * 1.1,
        y + Math.sin(turn) * far * 1.1,
        3.8,
      ),
      thread,
    )
  }),
]

/** All of it but the thumb, straight, with its fingertips at 0: it is bent as it is shown. */
const mittOf = ({ colors, deep, high, thread }: Wool): Glass => [
  {
    points: [
      0, 2, 7, -24, 28, -41, 62, -49, 96, -52, 126, -47, 154, -36, 184, -32,
      184, 32, 154, 37, 126, 47, 96, 51, 62, 48, 28, 40, 7, 26,
    ],
    colors,
    light: 1,
    outer: 6,
    inner: 2.8,
    cut: alongLines([54, -60, 46, 0, 54, 60], [112, -60, 122, 0, 112, 60]),
    painted: {
      deep,
      high,
      round: 30,
      hatch: 0.14,
      strokes: [
        ...ribs(8, 50, 34, 6),
        ...ribs(140, 182, 30, 4),
        // A band of zigzag, as on all that is knitted by grandmothers
        line(
          Array.from({ length: 9 }, (_, i) => [
            i % 2 ? 62 : 72,
            -44 + i * 11,
          ]).flat(),
          6,
          { paint: thread },
        ),
        ...star(100, 0, 23, thread),
        // Darned at its tip, with the wrong thread
        ...[-8, 0, 8].flatMap((by) => [
          line([16, 14 + by, 38, 12 + by], 3, { paint: thread }),
          line([27 + by, 1, 26 + by, 25], 3, { paint: thread }),
        ]),
        wash([18, -28, 60, -40, 140, -36], 11, 0.55, "light"),
      ],
    },
  },
]

/** As he makes a fist: fingers rolled in, and the thumb across. */
const fistOf = ({ colors, deep, high, thread }: Wool): Glass => [
  {
    points: [
      26, -31, 0, -42, -34, -53, -72, -50, -98, -28, -104, 4, -94, 36, -66, 54,
      -32, 54, 0, 42, 26, 31,
    ],
    colors,
    light: 1,
    outer: 6,
    inner: 2.8,
    cut: alongLines([-60, -70, -52, 0, -60, 70]),
    painted: {
      deep,
      high,
      round: 30,
      hatch: 0.16,
      strokes: [
        ...ribs(24, -14, 30, 4),
        ...star(-34, -12, 20, thread),
        // Where four fingers are folded in
        ...[-20, 2, 24].map((y) =>
          line([-102, y, -84, y + 3, -66, y - 1], 4, { strength: 0.6 }),
        ),
        wash([-84, -32, -50, -42, 0, -34], 11, 0.55, "light"),
      ],
    },
  },
  {
    points: limb([-14, 36, -36, 34, -60, 26, -84, 16], [16, 20, 19, 12]),
    colors: [colors[1]],
    light: 1.2,
    outer: 5,
    painted: {
      deep,
      high,
      round: 15,
      strokes: [line([-52, 10, -56, 28, -54, 44], 5, { paint: thread })],
    },
  },
]

/** It hangs below the palm, and points along with the fingers. */
const thumbOf = ({ colors, deep, high, thread }: Wool): Glass => [
  {
    points: limb(
      [32, -10, 8, 0, -22, 8, -54, 12, -78, 10],
      [18, 27, 27, 25, 13],
    ),
    colors: [colors[1], colors[0]],
    light: 0.98,
    outer: 5.5,
    inner: 2.6,
    cut: alongLines([-38, -40, -42, 0, -38, 60]),
    painted: {
      deep,
      high,
      round: 18,
      strokes: [
        ...ribs(-46, -76, 17, 4),
        line([-30, -16, -35, 10, -30, 36], 6, { paint: thread }),
        wash([-62, 0, -30, -6, 4, -14], 8, 0.5, "light"),
      ],
    },
  },
]

/** What the eye still sees of it where it was a moment ago: its own wool, drawn long. */
const smearOf = ({ colors, high, deep }: Wool): Glass =>
  [
    { y: -30, long: 200, wide: 13 },
    { y: -2, long: 270, wide: 19 },
    { y: 28, long: 180, wide: 12 },
  ].map(({ y, long, wide }, i) => ({
    points: limb(
      [-20, y, long * 0.3, y * 0.94, long * 0.7, y * 0.8, long, y * 0.66],
      [wide, wide, wide * 0.6, 1],
    ),
    colors: [colors[i % colors.length]],
    light: 1.2,
    outer: 3,
    painted: { deep, high, round: 9 },
  }))

const dressed = (wool: Wool) => ({
  mitt: mittOf(wool),
  fist: fistOf(wool),
  thumb: thumbOf(wool),
  smear: smearOf(wool),
  light: wool.light,
})
/** The one that comes alone, or from the right, and the one from the left. */
export const hands = [MARIGOLD, ROSE].map(dressed)
