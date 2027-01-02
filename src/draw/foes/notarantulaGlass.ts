import { line, ring, spot, type Stroke, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"

/*
 * All that the Notarantula is made of: wax, vellum, brass and ink. Her legs lie along the
 * x axis, from their joint on.
 */

/** Sealing wax, of which she is made, the vellum that she wears, and brass. */
const WAX = "#b0409c"
const WAX_LIT = "#d062b4"
const WAX_DEEP = "#3c1068"
const WAX_HIGH = "#ffc4ec"
const VELLUM = "#fbeccb"
const VELLUM_DEEP = "#9a6a9c"
const VELLUM_HIGH = "#fffdf0"
const BRASS = "#f0b23c"
const BRASS_DEEP = "#9a4a3c"
const BRASS_HIGH = "#fff6c0"
const NIGHT = "#1a0a2c"
const INK = "#4a5cd8"

const wax = (strokes: readonly Stroke[] = [], round = 12) => ({
  deep: WAX_DEEP,
  high: WAX_HIGH,
  round,
  strokes,
})
const vellum = (strokes: readonly Stroke[] = [], round = 7) => ({
  deep: VELLUM_DEEP,
  high: VELLUM_HIGH,
  round,
  strokes,
})

const disc = (x: number, y: number, a: number, b = a) =>
  ring(x, y, a, b).slice(0, 24)

/** Her eyes from below: the two that she reads with, and six that look out for clients. */
const PAIRS = [
  { y: -25, aside: 17, size: 14.5 },
  { y: -47, aside: 30, size: 6.6 },
  { y: -52, aside: 11, size: 7.8 },
  { y: -66, aside: 21, size: 5 },
]

/**
 * What she is the notary with: a ball of sealing wax, as large as herself, with her own
 * seal pressed into it, as nobody else has ever asked for that.
 */
const belly: Glass = [
  {
    points: soften([
      -8, -78, 34, -72, 64, -44, 74, -4, 64, 34, 42, 54, 34, 78, 23, 60, 4, 66,
      -8, 88, -20, 64, -48, 52, -70, 20, -74, -22, -50, -62,
    ]),
    colors: [WAX],
    light: 1.25,
    outer: 7,
    painted: wax(
      [
        line([-56, -34, -36, -58, -6, -66], 9, { paint: "light" }),
        line([-64, -8, -62, -20], 6, { paint: "light" }),
        line([-8, 70, -8, 80], 4, { paint: "light" }),
        wash([-50, 42, 0, 56, 48, 40], 13, 0.4),
      ],
      34,
    ),
  },
  // The seal, and her own face in it, with all that looks out of it
  {
    points: disc(-20, -4, 43, 42),
    colors: [WAX_LIT],
    light: 1.35,
    outer: 4.5,
    painted: wax(
      [line(ring(-20, -4, 34, 33), 3, { strength: 0.6, width: [3] })],
      9,
    ),
  },
  ...PAIRS.flatMap(({ y, aside, size }) =>
    ([-1, 1] as const).map((side): Shape => ({
      points: disc(-20 + side * aside * 0.62, y * 0.6 + 19, size * 0.5),
      colors: [WAX_DEEP],
      light: 0.9,
      outer: 0,
      painted: {},
    })),
  ),
  {
    points: limb([-29, 17, -20, 14, -11, 17], [1.4, 2.6, 1.4]),
    colors: [WAX_DEEP],
    light: 0.9,
    outer: 0,
    painted: {},
  },
]

/** The bodice in which all of her legs meet. */
const chest: Glass = [
  {
    points: soften([
      -30, -34, 0, -42, 28, -32, 36, -4, 26, 26, 2, 36, -26, 24, -36, -4,
    ]),
    colors: [WAX],
    light: 1.06,
    outer: 6,
    painted: wax(
      [-10, 4, 18].map((y) => spot(disc(3, y, 3.6), BRASS)),
      15,
    ),
  },
]

/** The bands that all of her trade wear, and no one else. */
const bands: Glass = [
  {
    points: [-20, -6, 0, -11, 20, -6, 16, 7, 0, 3, -16, 7],
    colors: [VELLUM],
    light: 1.3,
    outer: 4.4,
    painted: vellum(),
  },
  ...([-1, 1] as const).map((side) => ({
    points: [side * 2, 2, side * 13, 4, side * 19, 41, side * 4, 42],
    colors: [VELLUM],
    light: 1.3,
    outer: 4.4,
    isSharp: true,
    painted: vellum([
      line([side * 8, 10, side * 10, 34], 2.2, { strength: 0.5 }),
    ]),
  })),
]

/** One roll of her wig, seen from its end. */
const rollOf = (x: number, y: number, size: number): Shape => ({
  points: disc(x, y, size * 1.25, size),
  colors: [VELLUM],
  light: 1.3,
  outer: 4,
  painted: vellum(
    [
      line(
        Array.from({ length: 11 }, (_, i) => i * 0.8).flatMap((turn) => [
          x + Math.cos(turn) * size * (0.12 + turn * 0.08) * 1.2,
          y + Math.sin(turn) * size * (0.12 + turn * 0.08),
        ]),
        2.6,
        { strength: 0.7 },
      ),
    ],
    7,
  ),
})

/** A wig such as the law wears, and under it a small face that has read everything. */
const head: Glass = [
  {
    points: soften([
      -46, 8, -56, -22, -50, -54, -38, -82, -16, -99, 16, -99, 38, -82, 50, -54,
      56, -22, 46, 8, 20, 14, -20, 14,
    ]),
    colors: [VELLUM],
    light: 1.25,
    outer: 6,
    painted: vellum(
      ([-1, 1] as const).flatMap((side) => [
        line([side * 6, -97, side * 14, -88, side * 30, -72], 3),
        line([side * 20, -95, side * 36, -74, side * 42, -56], 3, {
          strength: 0.6,
        }),
      ]),
      14,
    ),
  },
  {
    points: soften([
      -39, -30, -37, -58, -20, -77, 0, -68, 20, -77, 37, -58, 39, -30, 32, 2,
      14, 23, -14, 23, -32, 2,
    ]),
    colors: ["#e6a8dc"],
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#6a2c9c",
      high: "#ffe6f4",
      round: 12,
      strokes: [
        // What eight eyes do to a face, in three hundred years.
        line([-30, -6, -22, 2, -12, 2], 2.6, { strength: 0.55 }),
        line([30, -6, 22, 2, 12, 2], 2.6, { strength: 0.55 }),
        wash([-26, 10, 0, 18, 26, 10], 7, 0.35),
      ],
    },
  },
]

/** The front of that wig. It slips with each blow, and then she sees nothing any more. */
const curls: Glass = [
  {
    points: soften([
      -47, -52, -40, -84, -17, -102, 17, -102, 40, -84, 47, -52, 28, -66, 0,
      -76, -28, -66,
    ]),
    colors: [VELLUM],
    light: 1.3,
    outer: 5,
    painted: vellum(
      ([-1, 1] as const).flatMap((side) => [
        line([side * 5, -98, side * 8, -86, side * 9, -77], 3),
        line([side * 18, -96, side * 28, -82, side * 30, -69], 3, {
          strength: 0.6,
        }),
      ]),
      10,
    ),
  },
  ...([-1, 1] as const).flatMap((side) => [
    rollOf(side * 45, -49, 11),
    rollOf(side * 51, -25, 13),
    rollOf(side * 48, 1, 14),
  ]),
]

/** A knot. The pens that she can't find are in it: see `spare`. */
const knot: Glass = [
  {
    points: disc(0, 0, 17, 14),
    colors: [VELLUM],
    light: 1.2,
    outer: 5,
    painted: vellum([line([-10, 4, -2, -8, 9, -4, 6, 5, -2, 3], 2.6)]),
  },
]
/** One of those. They lie there like the ears of a dog, and stand up like those. */
const spare: Glass = [
  {
    points: limb([0, 4, 0, -10, 0, -22, 0, -42], [3, 6.5, 7.4, 1]),
    colors: [INK, "#7c90f4"],
    light: 1.35,
    outer: 4.4,
    cut: (_, y) => (y > -16 ? 0 : 1),
    inner: 2,
    painted: {
      deep: "#1a1470",
      high: "#dce6ff",
      round: 4,
      strokes: [line([0, 2, 0, -38], 1.8)],
    },
  },
]

const eyesIn = (looks: readonly Look[], isLit = false): Glass => [
  {
    points: limb([-8, -27, 0, -31, 8, -27], [2.6, 3, 2.6]),
    colors: [BRASS],
    light: 1.3,
    outer: 2.6,
    painted: { deep: BRASS_DEEP, high: BRASS_HIGH, round: 2 },
  },
  ...PAIRS.flatMap(({ y, aside, size }, i) =>
    ([-1, 1] as const).flatMap((side): Shape[] => [
      // Only the two that she reads with have spectacles.
      {
        points: disc(side * aside, y, size * (i === 0 ? 1.34 : 1.3)),
        colors: [i === 0 ? BRASS : NIGHT],
        light: i === 0 ? 1.35 : 0.6,
        outer: i === 0 ? 3 : 0,
        painted:
          i === 0 ? { deep: BRASS_DEEP, high: BRASS_HIGH, round: 3 } : {},
      },
      {
        points: disc(side * aside, y, size * 1.1),
        colors: [NIGHT],
        light: 0.6,
        outer: 0,
        painted: {},
      },
      ...lampEye(
        {
          x: side * aside,
          y,
          size: size * (isLit ? 1.06 : 0.92),
          color: isLit ? "#c4ff7e" : "#8fe070",
          high: isLit ? "#ffffe4" : "#f6ffd0",
          inward: side < 0 ? 1 : -1,
        },
        looks[i % looks.length],
      ),
    ]),
  ),
]

/** What her eyes say. All eight of them light up as she is about to let go. */
const eyes = {
  idle: eyesIn(["sly", "calm"]),
  sly: eyesIn(["calm", "sly"]),
  asleep: eyesIn(["shut", "shut", "tired", "shut"]),
  cross: eyesIn(["angry", "angry", "sly"]),
  lit: eyesIn(["angry", "wide", "wide"], true),
  wide: eyesIn(["wide"]),
  glad: eyesIn(["shut", "wide", "shut"]),
  tired: eyesIn(["tired"]),
  dazed: eyesIn(["dazed", "wide"]),
  hurt: eyesIn(["shut"]),
}

/** Her mouth, by its upper lip. She has nibs for teeth. */
const gapOf = (wide: number, tall: number): Shape => ({
  points: soften([
    -wide,
    0,
    -wide * 0.5,
    -4,
    0,
    -2,
    wide * 0.5,
    -4,
    wide,
    0,
    wide * 0.9,
    tall * 0.6,
    wide * 0.4,
    tall,
    -wide * 0.4,
    tall,
    -wide * 0.9,
    tall * 0.6,
  ]),
  colors: [NIGHT],
  light: 0.7,
  outer: 4,
  painted: {
    strokes: [spot(disc(0, tall * 0.92, wide * 0.55, tall * 0.34), "#ff8fc0")],
  },
})
const fangs = (aside: number, long: number): Shape[] =>
  ([-1, 1] as const).map((side) => ({
    points: [side * (aside - 5.5), -2, side * (aside + 5.5), -2, side * (aside + 4),
      long * 0.55, side * (aside - 2), long], // prettier-ignore
    colors: [BRASS],
    light: 1.45,
    outer: 2.6,
    isSharp: true,
    painted: { deep: BRASS_DEEP, high: BRASS_HIGH, round: 3 },
  }))
const lips = (points: readonly number[]): Glass => [
  {
    points: limb(points, [1.2, 2.8, 2.8, 1.2]),
    colors: [WAX_DEEP],
    light: 0.9,
    outer: 0,
    painted: {},
  },
]
const mouths = {
  // She has never said yes at once.
  idle: lips([-11, 6, -4, 2, 4, 2, 11, 6]),
  glad: lips([-15, 0, -6, 7, 6, 7, 15, 0]),
  says: [gapOf(9, 10)],
  round: [gapOf(8, 15)],
  pants: [
    gapOf(13, 15),
    {
      points: soften([-6, 9, 6, 9, 8, 24, 0, 30, -8, 24]),
      colors: ["#ff8fc0"],
      light: 1.2,
      outer: 3,
      painted: { deep: "#a03890", high: "#ffe0f0", round: 5 },
    },
  ],
  roars: [gapOf(21, 32), ...fangs(11, 21)],
} satisfies Record<string, Glass>

/** From her hip to her knee: wax, as thick as it runs, with a ball of brass at its end. */
const thighOf = (long: number, isNear: boolean): Glass => [
  {
    points: limb(
      [-3, 0, long * 0.3, -2, long * 0.7, -1, long, 0],
      [9, 13, 9, 6],
    ),
    colors: isNear ? [WAX_LIT] : [WAX],
    light: isNear ? 1.3 : 0.9,
    outer: 5,
    painted: wax(
      [line([long * 0.12, -5, long * 0.75, -4], 3.6, { paint: "light" })],
      8,
    ),
  },
]
/** From her knee to the floor: the pen itself, and its nib, which is never dry. */
const penOf = (long: number, isNear: boolean): Glass => [
  {
    points: limb(
      [-4, 0, long * 0.2, 0, long * 0.5, 0, long - 36, 0],
      [7, 10.5, 8.5, 6],
    ),
    colors: isNear ? [INK] : ["#3c3ca0"],
    light: isNear ? 1.4 : 0.95,
    outer: 5,
    painted: {
      deep: "#1a1470",
      high: "#dce6ff",
      round: 7,
      strokes: [line([4, -3, long * 0.55, -2], 3.4, { paint: "light" })],
    },
  },
  {
    points: disc(0, 0, 9.5),
    colors: [BRASS],
    light: isNear ? 1.35 : 0.95,
    outer: 4.4,
    painted: { deep: BRASS_DEEP, high: BRASS_HIGH, round: 6 },
  },
  {
    points: [
      long - 40, -8, long - 35, -8, long - 24, -9.5, long - 1, 0, long - 24,
      9.5, long - 35, 8, long - 40, 8,
    ], // prettier-ignore
    colors: [BRASS],
    light: isNear ? 1.4 : 0.95,
    outer: 4.4,
    isSharp: true,
    painted: {
      deep: BRASS_DEEP,
      high: BRASS_HIGH,
      round: 5,
      strokes: [
        line([long - 35, -8, long - 35, 8], 2.4, { width: [2.4] }),
        line([long - 23, 0, long - 3, 0], 2.2),
        spot(disc(long - 24, 0, 2.6), "ink"),
      ],
    },
  },
]

/** The pen that she writes with, a whole feather. */
const quill: Glass = [
  {
    points: [
      0, 3, 14, -20, 18, -46, 34, -72, 52, -86, 50, -62, 40, -38, 24, -18, 4, 5,
    ], // prettier-ignore
    colors: [INK, "#7c90f4"],
    light: 1.3,
    outer: 4.6,
    cut: (x, y) => (x * 0.9 + y > -24 ? 0 : 1),
    inner: 2,
    painted: {
      deep: "#1a1470",
      high: "#e6ecff",
      round: 9,
      strokes: [
        line([2, 3, 22, -30, 50, -82], 2.6, { paint: "light" }),
        line([30, -40, 41, -42], 2),
        line([24, -26, 34, -28], 2),
      ],
    },
  },
]

/*
 * Her legs: where each begins, where its knee is and where it stands, all from the
 * middle of her feet. What she hits with isn't among them, as she hits nobody.

/** The same glass, turned about its 0, 0, with all that is painted on it. */
const turnedBy = (glass: Glass, turn: number): Glass => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  const turned = (points: readonly number[]) => {
    const found: number[] = []
    for (let i = 0; i < points.length; i += 2) {
      const [x, y] = [points[i], points[i + 1]]
      found.push(x * c - y * s, x * s + y * c)
    }
    return found
  }
  return glass.map((shape) => ({
    ...shape,
    points: turned(shape.points),
    painted: {
      ...shape.painted,
      strokes: shape.painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: turned(stroke.points),
      })),
    },
  }))
}

/** How long both halves of her arms are. */
export const ARM = { upper: 52, fore: 50 }
const upperArm = turnedBy(thighOf(ARM.upper, true), Math.PI / 2)
const foreArm = turnedBy(penOf(ARM.fore, true), Math.PI / 2)

/** A drop of ink that gathers at a nib: what it hangs on is about to come down. */
const ink: Glass = [
  {
    points: soften([
      -16, 0, -6, -7, 4, -13, 15, -12, 21, 0, 15, 12, 4, 13, -6, 7,
    ]),
    colors: ["#5a72f0"],
    light: 1.6,
    outer: 3.4,
    painted: {
      deep: "#2a34b8",
      high: "#dfe8ff",
      round: 9,
      strokes: [line([0, -6, 8, -8, 14, -4], 3.4, { paint: "light" })],
    },
  },
]
/** Her seal as it gets hot: wax runs in its rim, and in the face that is pressed into it. */
const hotSeal: Glass = [
  {
    points: disc(0, 0, 42, 41),
    colors: ["#ff8ad4"],
    light: 1.45,
    outer: 0,
    painted: {
      deep: "#d84ab0",
      high: "#ffe2b0",
      round: 14,
      strokes: [
        line(ring(0, 0, 32, 31), 4, { width: [4], strength: 0.55 }),
        ...PAIRS.flatMap(({ y, aside, size }) =>
          ([-1, 1] as const).map((side) =>
            spot(
              disc(side * aside * 0.62, y * 0.6 + 23, size * 0.55),
              "#8a2a88",
            ),
          ),
        ),
        line([-9, 21, 0, 18, 9, 21], 4, { paint: "#8a2a88" }),
      ],
    },
  },
]
/** What a pen leaves in the air, from high up behind it down to where it lands. */
const arcOf = (reach: number, high: number, thick: number): Glass => {
  const turns = Array.from({ length: 15 }, (_, i) => i / 14)
  const at = (part: number, less: number) => {
    const turn = -1.95 + part * 1.95
    return [Math.cos(turn) * (reach - less), Math.sin(turn) * (high - less)]
  }
  return [
    {
      points: [
        ...turns.flatMap((part) => at(part, 0)),
        ...turns
          .toReversed()
          .flatMap((part) => at(part, thick * Math.sin(part * 2.6) ** 1.3)),
      ],
      colors: ["#5468e4", "#a8b8ff"],
      light: 1.3,
      outer: 0,
      inner: 0,
      cut: (x, y) => (Math.hypot(x / reach, y / high) > 0.9 ? 1 : 0),
      painted: { deep: "#2a34b8", high: "#e6ecff", round: 12 },
    },
  ]
}
/** Warm wax that is torn upwards as she falls. */
const streaks: Glass = [-62, -30, 4, 38, 66].map((x, i) => ({
  points: limb(
    [x, 0, x, -70 - (i % 2) * 40, x, -150 - (i % 2) * 70],
    [5, 4, 0.5],
  ),
  colors: ["#ffb8ea"],
  light: 1.6,
  outer: 0,
  painted: {},
}))

export {
  arcOf,
  bands,
  belly,
  BRASS,
  chest,
  curls,
  eyes,
  foreArm,
  head,
  hotSeal,
  INK,
  ink,
  knot,
  mouths,
  penOf,
  quill,
  spare,
  streaks,
  thighOf,
  upperArm,
  VELLUM,
  WAX,
}

/** What she goes up on in the end. It is longer than any hall is high. */
export const thread: Glass = [
  {
    points: [-2.5, -1100, 2.5, -1100, 2.5, 0, -2.5, 0],
    isSharp: true,
    colors: ["#e8dcff"],
    outer: 0,
    light: 1.2,
  },
]
