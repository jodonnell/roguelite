import { BATH, CARPET, CAT } from "@/src/sim/foes/notarantulaThings"
import { SHEET, type ThingName } from "@/src/sim/foes/notarantulaWill"
import { line, ring, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { box, ellipse, limb, soften } from "../glass/shapes"

/*
 * The pages of the Notarantula, and all that they leave to somebody. Each thing stands on
 * its 0, 0, but for the carpet, which has that in its middle, as it rolls.
 */

const VELLUM = "#fbe8c0"
const WAX = "#b0409c"
const CREAM = "#fff0cc"
const BRASS = "#f0b23c"
const SILVER = "#c4d6f4"
const INK = "#3d4fc4"

const disc = (x: number, y: number, a: number, b = a) =>
  ring(x, y, a, b).slice(0, 24)

const HALF = SHEET.width / 2
const HIGH = SHEET.height / 2
/** A sheet of vellum that has been rolled up for long, by its middle. */
export const sheet: Glass = [
  {
    points: [
      -HALF + 4, -HIGH + 8, -HALF / 2, -HIGH + 12, 0, -HIGH + 9, HALF / 2,
      -HIGH + 12, HALF - 4, -HIGH + 8, HALF - 1, -HIGH / 2, HALF - 6, 10,
      HALF - 1, HIGH / 2, HALF - 5, HIGH - 8, HALF / 2, HIGH - 4, 0, HIGH - 9,
      -HALF / 2, HIGH - 4, -HALF + 5, HIGH - 8, -HALF + 1, HIGH / 2, -HALF + 6,
      10, -HALF + 1, -HIGH / 2,
    ], // prettier-ignore
    colors: [VELLUM],
    light: 1.02,
    outer: 6,
    painted: {
      deep: "#9a5c88",
      high: "#fffdf0",
      round: 16,
      hatch: 0.1,
      strokes: [
        // A frame, a line for a name, and two that nobody reads.
        line([-66, -86, -66, 14], 2.4, { strength: 0.4, width: [2.4] }),
        line([66, -86, 66, 14], 2.4, { strength: 0.4, width: [2.4] }),
        ...[26, 38].map((y) =>
          line([-56, y, -20, y - 3, 14, y + 2, 54, y - 1], 3, {
            paint: INK,
            strength: 0.7,
          }),
        ),
        line([-60, 62, -48, 58, -42, 66], 2.6, { paint: INK, strength: 0.6 }),
        line([44, 62, 52, 58, 60, 66], 2.6, { paint: INK, strength: 0.6 }),
      ],
    },
  },
  // It is still rolled up at both of its ends.
  ...[-HIGH + 8, HIGH - 8].map((y): Shape => ({
    points: soften([
        -HALF, y - 7, 0, y - 9, HALF, y - 7, HALF + 5, y, HALF, y + 7, 0, y + 9,
        -HALF, y + 7, -HALF - 5, y,
      ]), // prettier-ignore
    colors: [VELLUM],
    light: 1.16,
    outer: 5,
    painted: { deep: "#9a5c88", high: "#fffdf0", round: 7 },
  })),
]

export const SEAL = 36
const blotOf = (color: string, lit: string, deep: string): Glass => [
  {
    points: soften([
      -SEAL, -6, -28, -27, -6, -SEAL - 1, 20, -33, SEAL + 2, -10, 35, 14, 25, 30,
      14, 46, 6, 36, -14, 38, -32, 24,
    ]), // prettier-ignore
    colors: [color],
    light: 1.22,
    outer: 5,
    painted: {
      deep,
      high: "#ffffff",
      round: 12,
      strokes: [line([-26, -14, -14, -27, 2, -31], 4, { paint: "light" })],
    },
  },
  {
    points: disc(0, 0, 25),
    colors: [lit],
    light: 1.1,
    outer: 3.4,
    painted: { deep, high: "#ffffff", round: 6 },
  },
]
/** The seal of whoever fights her. Their own face is put into it. */
export const heroSeal = blotOf(CREAM, "#ffcf6a", "#b0703c")
/** And hers. */
export const ladySeal: Glass = [
  ...blotOf(WAX, "#d062b4", "#3c1068"),
  ...[
    { y: 6, aside: 9, size: 6.4 },
    { y: -6, aside: 8, size: 4.4 },
    { y: -15, aside: 6, size: 3.2 },
  ].flatMap(({ y, aside, size }) =>
    ([-1, 1] as const).flatMap((side) =>
      lampEye(
        {
          x: side * aside,
          y,
          size,
          color: "#8fe070",
          high: "#f6ffd0",
          inward: side < 0 ? 1 : -1,
          dark: "#1a0a2c",
        },
        "wide",
      ),
    ),
  ),
]

const WIDE = BATH.width / 2
/** A bath on four feet, which was carried up here once by six men. */
const bath: Glass = [
  ...[-1, 1].map((side): Shape => ({
    points: limb(
      [side * 52, -26, side * 66, -16, side * 62, -5, side * 76, -3],
      [9, 8, 6, 4],
    ),
    colors: [BRASS],
    light: 1.15,
    outer: 5,
    painted: { deep: "#9a4a3c", high: "#fff6c0", round: 5 },
  })),
  {
    points: soften([
      -WIDE + 6, -BATH.height + 12, 0, -BATH.height + 18, WIDE - 6,
      -BATH.height + 12, WIDE - 12, -74, WIDE - 30, -38, 44, -20, 0, -16, -44,
      -20, -WIDE + 30, -38, -WIDE + 12, -74,
    ]), // prettier-ignore
    colors: ["#58c0c8", "#6ad0d0"],
    light: 1.08,
    cut: (_, y) => (y > -58 ? 0 : 1),
    outer: 6,
    inner: 2.6,
    painted: {
      deep: "#1c4a94",
      high: "#f0fff8",
      round: 26,
      strokes: [
        line([-72, -92, -66, -62, -50, -40], 6, { paint: "light" }),
        wash([-50, -26, 0, -22, 50, -26], 8, 0.4),
        // A flower on its side, and a chip from the last time.
        ...[0, 1, 2, 3, 4].map((i) => {
          const turn = (i / 5) * Math.PI * 2
          const [x, y] = [Math.cos(turn) * 10, Math.sin(turn) * 10]
          return spot(disc(14 + x, -66 + y, 6), "#fff6dc")
        }),
        spot(disc(14, -66, 5), BRASS),
        line([54, -52, 62, -58, 60, -47], 2.6),
      ],
    },
  },
  {
    points: soften([
      -WIDE, -BATH.height + 8, 0, -BATH.height + 2, WIDE, -BATH.height + 8,
      WIDE, -BATH.height + 20, 0, -BATH.height + 24, -WIDE, -BATH.height + 20,
    ]), // prettier-ignore
    colors: [CREAM],
    light: 1.25,
    outer: 5.5,
    painted: { deep: "#8a7ab8", high: "#ffffff", round: 7 },
  },
  {
    points: limb(
      [62, -BATH.height + 8, 64, -BATH.height - 16, 46, -BATH.height - 18, 44,
        -BATH.height - 6], // prettier-ignore
      [6, 6, 6, 5],
    ),
    colors: [BRASS],
    light: 1.25,
    outer: 4.4,
    painted: { deep: "#9a4a3c", high: "#fff6c0", round: 4 },
  },
]

const ROUND = CARPET.size / 2
const coil = Array.from({ length: 40 }, (_, i) => {
  const part = i / 39
  const turn = part * Math.PI * 5.4
  const far = (1 - part) * (ROUND - 9) + 4
  return [Math.cos(turn) * far, Math.sin(turn) * far]
}).flat()
/** The good carpet, rolled up, as it is seen from its end. */
const carpet: Glass = [
  {
    points: limb([20, ROUND - 6, 48, ROUND - 2, 64, ROUND - 9], [7, 6, 2]),
    colors: [BRASS],
    light: 1.1,
    outer: 4.4,
    painted: { deep: "#9a4a3c", high: "#fff6c0", round: 4 },
  },
  {
    points: disc(0, 0, ROUND),
    colors: ["#e07a4a", "#5a4ab0", "#f0a860"],
    light: 1.1,
    cut: (x, y) => {
      const turns = (Math.atan2(y, x) / (Math.PI * 2) + 1) % 1
      return Math.floor(Math.hypot(x, y) / 17 + turns + 9) % 3
    },
    inner: 2,
    outer: 6,
    painted: {
      deep: "#4a1c60",
      high: "#ffe8b8",
      round: 16,
      strokes: [line(coil, 4.4, { width: [4.4] })],
    },
  },
]

const spoonAt = (x: number, y: number, turn: number, long: number): Shape[] => {
  const to = (far: number) => [
    x + Math.cos(turn) * far,
    y + Math.sin(turn) * far,
  ]
  const [bx, by] = to(long)
  return [
    {
      points: limb([x, y, ...to(long * 0.5), ...to(long - 8)], [5, 3.4, 4]),
      colors: [SILVER],
      light: 1.25,
      outer: 4,
      painted: { deep: "#3c3c98", high: "#ffffff", round: 3 },
    },
    {
      points: soften(
        Array.from({ length: 8 }, (_, i) => {
          const at = (i / 8) * Math.PI * 2
          const [a, b] = [Math.cos(at) * 17, Math.sin(at) * 11]
          const [c, s] = [Math.cos(turn), Math.sin(turn)]
          return [bx + a * c - b * s, by + a * s + b * c]
        }).flat(),
      ),
      colors: [SILVER],
      light: 1.3,
      outer: 4.4,
      painted: {
        deep: "#3c3c98",
        high: "#ffffff",
        round: 7,
        strokes: [
          line([bx - 5, by - 5, bx + 3, by - 6], 2.6, { paint: "light" }),
        ],
      },
    },
  ]
}
/** All of the silver, held together by a ribbon. */
const silver: Glass = [
  ...[-2.5, -0.64, -2.1, -1.04, -1.57].flatMap((turn) =>
    spoonAt(Math.cos(turn) * 8, -30, turn, 62),
  ),
  {
    points: [-17, -42, 0, -36, 17, -42, 20, -22, 9, -4, -9, -4, -20, -22],
    colors: [WAX],
    light: 1.15,
    outer: 4.6,
    painted: {
      deep: "#3c1068",
      high: "#ffc4ec",
      round: 7,
      strokes: [line([-14, -30, 0, -25, 15, -30], 3)],
    },
  },
]
/** One of it, as it flies, from its middle. */
export const spoon: Glass = spoonAt(-26, 0, 0, 44)

const FUR = "#7a62c8"
const fur = (round = 12) => ({
  deep: "#2a1468",
  high: "#dcd0ff",
  round,
  hatch: 0.14,
})
/** Its face is the same whatever it does, as it doesn't care. */
const catHead = (x: number, y: number, look: Look): Glass => [
  {
    points: [
      x - 25, y + 4, x - 27, y - 14, x - 26, y - 34, x - 11, y - 23, x + 9,
      y - 23, x + 24, y - 36, x + 27, y - 12, x + 25, y + 6, x + 12, y + 18,
      x - 12, y + 18,
    ], // prettier-ignore
    colors: [FUR],
    light: 1.14,
    outer: 5,
    isSharp: false,
    painted: {
      ...fur(9),
      strokes: [
        spot([x - 4, y + 5, x + 4, y + 5, x, y + 10], "#ffb0c8"),
        ...[-1, 1].map((side) =>
          line([x + side * 11, y + 8, x + side * 28, y + 5], 2, {
            paint: "light",
          }),
        ),
      ],
    },
  },
  ...([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: x + side * 11,
        y: y - 5,
        size: 6.6,
        color: "#ffd23a",
        high: "#fffcc8",
        inward: side < 0 ? 1 : -1,
        dark: "#160828",
      },
      look,
    ),
  ),
]
const tail = (points: readonly number[]): Shape => ({
  points: limb(points, [9, 8, 7, 5]),
  colors: [FUR],
  light: 1,
  outer: 5,
  painted: fur(6),
})
const collar = (x: number, y: number): Shape => ({
  points: soften([x - 15, y, x, y + 5, x + 15, y, x + 15, y + 8, x, y + 14, x - 15,
    y + 8]), // prettier-ignore
  colors: [BRASS],
  light: 1.25,
  outer: 3.6,
  painted: { deep: "#9a4a3c", high: "#fff6c0", round: 4 },
})
const catHigh = CAT.height
/** It looks to the right in all of them. */
export const catGlass = {
  sits: [
    tail([-26, -10, -48, -12, -56, -34, -46, -48]),
    {
      points: soften([
        -30, 0, -37, -26, -22, -50, 2, -62, 22, -48, 28, -20, 30, 0,
      ]),
      colors: [FUR],
      light: 1.1,
      outer: 5.5,
      painted: { ...fur(16), strokes: [line([8, -4, 10, -22], 3)] },
    },
    collar(6, -58),
    ...catHead(8, -catHigh + 8, "tired"),
  ],
  crouches: [
    tail([-44, -16, -62, -22, -66, -44, -54, -56]),
    {
      points: soften([
        -48, 0, -56, -24, -40, -44, -10, -34, 18, -36, 38, -20, 46, 0,
      ]),
      colors: [FUR],
      light: 1.1,
      outer: 5.5,
      painted: {
        ...fur(14),
        strokes: [
          line([-30, -2, -22, -20, -36, -28], 3),
          line([24, -2, 22, -14], 3),
        ],
      },
    },
    ...catHead(30, -34, "angry"),
  ],
  leaps: [
    tail([-44, -36, -64, -40, -76, -56, -84, -58]),
    {
      points: limb([-40, -30, -58, -16, -70, -2], [13, 8, 6]),
      colors: [FUR],
      light: 1,
      outer: 5,
      painted: fur(7),
    },
    {
      points: soften([
        -52, -34, -30, -58, 8, -62, 34, -48, 30, -26, 0, -22, -36, -18,
      ]),
      colors: [FUR],
      light: 1.1,
      outer: 5.5,
      painted: fur(14),
    },
    {
      points: limb([24, -34, 48, -20, 68, -22], [12, 8, 7]),
      colors: [FUR],
      light: 1.15,
      outer: 5,
      painted: {
        ...fur(6),
        strokes: [line([66, -26, 74, -26], 2.4), line([66, -20, 74, -19], 2.4)],
      },
    },
    ...catHead(38, -54, "angry"),
  ],
} satisfies Record<string, Glass>

/** Her tea. It has been the same cup for three hundred years. */
const tea: Glass = [
  {
    points: limb([26, -40, 46, -42, 44, -20, 22, -16], [5, 5, 5, 4]),
    colors: [CREAM],
    light: 1.2,
    outer: 4.4,
    painted: { deep: "#8a7ab8", high: "#ffffff", round: 3 },
  },
  {
    points: soften([-34, -52, 34, -52, 30, -24, 16, -8, -16, -8, -30, -24]),
    colors: [CREAM],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#8a7ab8",
      high: "#ffffff",
      round: 11,
      strokes: [
        spot(disc(0, -30, 7), WAX),
        line([-20, -30, -9, -30], 3, { paint: INK }),
        line([9, -30, 20, -30], 3, { paint: INK }),
      ],
    },
  },
  {
    points: ellipse(0, -52, 33, 7),
    colors: ["#d8843c"],
    light: 1.25,
    outer: 4,
    painted: { deep: "#7a3430", high: "#ffe0a0", round: 4 },
  },
  {
    points: soften([-44, -8, 44, -8, 30, 1, -30, 1]),
    colors: [CREAM],
    light: 1.2,
    outer: 4.6,
    painted: { deep: "#8a7ab8", high: "#ffffff", round: 4 },
  },
]

/** The carpet once she has it: around her shoulders, as it is cold in here. */
export const shawl: Glass = [
  {
    points: soften([
      -84, -60, -50, -96, 0, -84, 40, -96, 76, -64, 92, -8, 84, 30, 40, 18, 8,
      44, -34, 22, -88, 34, -98, -6,
    ]),
    colors: ["#e07a4a", "#5a4ab0", "#f0a860"],
    light: 1.1,
    cut: (x, y) => Math.floor((y + Math.abs(x) * 0.35 + 200) / 24) % 3,
    inner: 2.4,
    outer: 6,
    painted: {
      deep: "#4a1c60",
      high: "#ffe8b8",
      round: 20,
      strokes: [line([0, -80, 6, -30, 8, 36], 4)],
    },
  },
]

/** What each page has a picture of, and what comes. */
export const thingGlass: Readonly<Record<ThingName, Glass>> = {
  bath,
  carpet,
  silver,
  cat: catGlass.sits,
  tea,
}

/** A bow for two pages that are read as one. */
export const bow: Glass = [
  ...[-1, 1].flatMap((side): Shape[] => [
    {
      points: limb([side * 4, 4, side * 16, 26, side * 24, 44], [5, 7, 7]),
      colors: [WAX],
      light: 1,
      outer: 4,
      painted: { deep: "#3c1068", high: "#ffc4ec", round: 4 },
    },
    {
      points: soften([0, 0, side * 22, -18, side * 40, -8, side * 34, 14, side * 16,
        10]), // prettier-ignore
      colors: [WAX],
      light: 1.18,
      outer: 4.6,
      painted: {
        deep: "#3c1068",
        high: "#ffc4ec",
        round: 7,
        strokes: [line([side * 6, 0, side * 24, -4], 2.6)],
      },
    },
  ]),
  {
    points: disc(0, 0, 9),
    colors: ["#d062b4"],
    light: 1.25,
    outer: 4,
    painted: { deep: "#3c1068", high: "#ffc4ec", round: 4 },
  },
]

/** Where nothing is left of a line: what holds the page is as thin as a thread. */
export const clip: Glass = [
  {
    points: box(-9, -9, 18, 18),
    colors: [BRASS],
    light: 1.2,
    outer: 4,
    painted: { deep: "#9a4a3c", high: "#fff6c0", round: 4 },
  },
]
