import { line, ring, spot, type Stroke, wash } from "../../glass/brush"
import type { Glass, Shape } from "../../glass/paintPart"

/** Oat-colored wool and a mint one, knitted by somebody with a lot of time. */
const OAT = { deep: "#7a3a58", high: "#ffe2a4", depth: 0.6 }
const MINT = { deep: "#12486e", high: "#d0fff0" }
const CREAM = { deep: "#9a70a0", high: "#fffbe0" }
const BONE = { deep: "#8a6ab0", high: "#fffff0" }

/** Rows of stitches, across what goes to the right. */
const ribs = (
  from: number,
  to: number,
  half: number,
  count: number,
): Stroke[] =>
  Array.from({ length: count }, (_, i) => {
    const x = from + ((i + 0.5) / count) * (to - from)
    return line([x - 3, -half, x + 3, 0, x - 3, half], 2.4, { strength: 0.45 })
  })

const claw = (x: number, y: number, bent: number): Shape => ({
  points: [
    x - 4,
    y - 5,
    x + 12,
    y - 5,
    x + 25,
    y + bent,
    x + 10,
    y + 5,
    x - 4,
    y + 5,
  ],
  colors: ["#fff0d0"],
  light: 1.25,
  isSharp: true,
  outer: 3.5,
  painted: { ...BONE, round: 4 },
})

/** The end of an arm that points right, with what it hangs by. */
const pawAt = (x: number, y = 0): Glass => [
  claw(x + 10, y - 11, 4),
  claw(x + 14, y, 4),
  claw(x + 10, y + 11, 4),
  {
    points: ring(x + 3, y, 15, 17).slice(0, 24),
    colors: ["#d29a5c"],
    light: 1.08,
    outer: 4.5,
    painted: { ...OAT, round: 12 },
  },
]

const sleeve = (
  from: number,
  to: number,
  y: number,
  isMint: boolean,
): Shape => ({
  points: [
    from,
    y - 10,
    (from + to) / 2,
    y - 12,
    to,
    y - 10,
    to + 2,
    y,
    to,
    y + 10,
    (from + to) / 2,
    y + 12,
    from,
    y + 10,
    from - 2,
    y,
  ],
  colors: [isMint ? "#46b89c" : "#d29a5c"],
  light: 1.08,
  outer: 4,
  painted: {
    ...(isMint ? MINT : OAT),
    round: 9,
    strokes: ribs(from, to, 9, 2).map((stroke) => ({
      ...stroke,
      points: stroke.points.map((value, i) => (i % 2 ? value + y : value)),
    })),
  },
})

/** A dark patch, as of one who has slept for years, and what it looks out of. */
const eye = (y: number, isAwake: boolean): Stroke[] => [
  spot(ring(79, y, 8, 9), "#4a2c78"),
  ...(isAwake
    ? [spot(ring(80, y, 5.5), "#ffe07a"), spot(ring(81, y, 2.6), "#1c0a30")]
    : [
        line([81, y - 6, 77, y, 81, y + 6], 3.6, {
          width: [3.4],
          paint: "#fff0c0",
        }),
      ]),
]

const HEAD = 74
/** Held by its feet. Its face looks at whoever looks at it, and up is ahead. */
const body = (isAwake: boolean): Glass => [
  {
    // Its feet, which hug the hand.
    points: [-15, -12, -2, -16, 14, -11, 14, 11, -2, 16, -15, 12, -20, 0],
    colors: ["#46b89c"],
    painted: { ...MINT, round: 9, strokes: ribs(-14, 12, 12, 3) },
  },
  {
    points: [
      4, -13, 24, -27, 50, -27, 66, -16, 66, 16, 50, 27, 24, 27, 4, 13, 0, 0,
    ],
    colors: ["#d29a5c"],
    light: 1.08,
    outer: 5.5,
    painted: {
      ...OAT,
      round: 20,
      strokes: [
        ...ribs(8, 60, 23, 5),
        wash([18, 0, 34, 0, 52, 0], 22, 0.55, "#fff0cc"),
      ],
    },
  },
  {
    points: ring(HEAD, 0, 31, 36).slice(0, 24),
    colors: ["#d29a5c"],
    light: 1.12,
    outer: 5.5,
    painted: { ...OAT, round: 19 },
  },
  {
    points: ring(HEAD - 1, 0, 22, 28).slice(0, 24),
    colors: ["#fff0d0"],
    light: 1.15,
    outer: 3,
    painted: {
      ...CREAM,
      round: 12,
      strokes: [
        ...eye(-13, isAwake),
        ...eye(13, isAwake),
        spot(ring(69, 0, 3.5, 5), "#3a1a50"),
        // It smiles in its sleep.
        line([64, -9, 60, 0, 64, 9], 2.6, { width: [2.4] }),
      ],
    },
  },
]

const SLEEVES = 3
const SLEEVE = 17
const ARM_FROM = 97
export const SLOTH_LENGTH = 168

/** Asleep with its arm out, hanging asleep, and hanging at great speed. */
export const sloths: readonly Glass[] = [
  [
    ...pawAt(SLOTH_LENGTH - 26),
    ...Array.from({ length: SLEEVES }, (_, i) => {
      const x = ARM_FROM + i * SLEEVE
      return sleeve(x, x + SLEEVE, 0, i % 2 === 0)
    }),
    ...body(false),
  ],
  body(false),
  body(true),
]

/** The arm as it gets longer is made of these, one after another, along the right. */
export const SEGMENT = 34
export const segments: readonly Glass[] = [true, false].map((isMint) => [
  sleeve(-SEGMENT / 2 - 1, SEGMENT / 2 + 1, 0, isMint),
])
/** Its claws are in the ceiling at 0, 0. */
export const paw: Glass = pawAt(-18)
