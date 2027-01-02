import {
  alongLines,
  between,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { lamps } from "./lamps"
import { disc, NIGHT, NO_LEAD } from "./pieces"

/*
 * What the Eiderdowager is cut from: patches, down, and a goose's feet. Her quilt has four
 * shapes of its own, as it is plump, blown up, spread out or empty.
 */

const ROSE = "#f2589a"
const VIOLET = "#9560e6"
const CREAM = "#ffdca0"
const TEAL = "#2fc4b4"
const PEACH = "#ff9468"
/** The first is what all of her is made of until she is painted. */
const PATCHES = [VIOLET, CREAM, ROSE, TEAL, PEACH]
/** The shadow of each patch. */
const PLUM = "#5a1a78"
const DOWN = "#fff0d6"
const DOWN_DEEP = "#a98ae0"
const DOWN_HIGH = "#fffdec"
const FRILL = "#ffc4dc"
const GOLD = "#ffc43e"
const ORANGE = "#ff9624"
const RUST = "#c04a1e"
const LILAC = "#b486f6"

/** Down, wherever it is seen: cream in the light, and lilac in its shadow. */
const downy = (strokes: readonly Stroke[] = [], roundness = 12) => ({
  deep: DOWN_DEEP,
  high: DOWN_HIGH,
  round: roundness,
  strokes,
})

const isIn = (points: readonly number[], x: number, y: number) => {
  let isInside = false
  for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
    const [x1, y1, x2, y2] = [
      points[i],
      points[i + 1],
      points[j],
      points[j + 1],
    ]
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) {
      isInside = !isInside
    }
  }
  return isInside
}

/**
 * Patches with a button wherever four of them meet, each as plump as a cushion. `low` is
 * how flat they are seen, as on a quilt that is spread out.
 */
const quilted = (
  points: readonly number[],
  size: number,
  { low = 1, from = 0, outer = 7, light = 1.04, plump = 30 } = {},
): Glass => {
  const strokes: Stroke[] = []
  const buttons: Shape[] = []
  for (let i = -9; i <= 9; i += 1) {
    for (let j = -9; j <= 9; j += 1) {
      const at = (a: number, b: number) =>
        [((a + b) * size) / 2, ((a - b) * size * low) / 2] as const
      const [x, y] = at(i + 0.5, j + 0.5)
      if (isIn(points, x, y)) {
        strokes.push(
          wash(
            [x - size * 0.02, y - size * 0.16 * low, x + size * 0.14, y],
            size * 0.24 * Math.sqrt(low),
            0.55,
            "light",
          ),
          wash(
            [x - size * 0.3, y, x, y + size * 0.32 * low],
            size * 0.12,
            0.42,
          ),
        )
      }
      const [right, down] = at(i, j)
      const isInside = [-1, 1].every(
        (way) =>
          isIn(points, right + way * size * 0.24, down) &&
          isIn(points, right, down + way * size * 0.24 * low),
      )
      if (!isInside) continue
      // Cloth is drawn in to where a button holds it.
      for (const way of [0.5, 2.4, 3.7, 5.6]) {
        const [a, b] = [Math.cos(way) * size, Math.sin(way) * size * low]
        strokes.push(
          line(
            [
              right + a * 0.1,
              down + b * 0.1,
              right + a * 0.22,
              down + b * 0.25,
            ],
            2.2,
            { paint: PLUM, strength: 0.6 },
          ),
        )
      }
      buttons.push(
        disc(right, down, 5, 5 * Math.sqrt(low), GOLD, {
          light: 1.35,
          outer: 2.6,
        }),
      )
    }
  }
  return [
    {
      points,
      colors: PATCHES,
      cut: (x, y) =>
        (((Math.floor((x + y / low) / size) * 2 +
          Math.floor((x - y / low) / size) +
          from) %
          5) +
          5) %
        5,
      inner: 3,
      outer,
      light,
      painted: { deep: PLUM, round: plump, relief: 1.1, hatch: 0.08, strokes },
    },
    ...buttons,
  ]
}

/** A hem of lace: scallops in two colors by turns. */
const lace = (
  places: readonly (readonly [number, number])[],
  r: number,
): Glass =>
  places.map(([x, y], i) => ({
    points: ellipse(x, y, r, r * 0.95, 14),
    colors: [i % 2 ? FRILL : DOWN],
    outer: 4.4,
    painted: downy(
      [
        line([x - r * 0.5, y + r * 0.5, x, y + r * 0.15], 2, {
          strength: 0.3,
          paint: PLUM,
        }),
      ],
      7,
    ),
  }))

const steps = (from: number, to: number, count: number) =>
  Array.from(
    { length: count },
    (_, i) => from + ((to - from) * i) / (count - 1),
  )

/** As she is when nothing is the matter: broad in the beam, and high before. */
const PLUMP = [
  -146, -26, -120, -66, -62, -90, 8, -94, 76, -88, 126, -58, 142, -8, 124, 44,
  70, 78, 0, 86, -72, 76, -124, 42,
]
export const plump: Glass = [
  ...lace(
    steps(-102, 102, 8).map((x) => [x, 74 - (x / 112) ** 2 * 28] as const),
    18,
  ),
  ...quilted(PLUMP, 80, { from: 1 }),
]

/** Blown up until every seam is tight, as a ball is. */
const BALL = round(0, 0, 124, 120)
export const ball: Glass = [
  ...lace(
    steps(-56, 56, 5).map((x) => [x, 112 - (x / 60) ** 2 * 16] as const),
    14,
  ),
  {
    points: BALL,
    colors: [VIOLET, CREAM, ROSE, TEAL, PEACH, VIOLET, ROSE],
    cut: (x, y) => {
      const wide = Math.sqrt(Math.max(0.02, 1 - (y / 126) ** 2)) * 124
      const column = Math.floor(((x / wide + 1.02) / 2.04) * 5)
      return column + (Math.abs(y) < 44 ? 0 : 3)
    },
    inner: 4,
    outer: 7.5,
    light: 1.12,
    painted: {
      deep: PLUM,
      high: "#fff0b0",
      round: 74,
      relief: 1.35,
      strokes: [
        wash([26, -76, 62, -50, 76, -18], 24, 0.85, "light"),
        // All of it is drawn to the one button that still holds.
        ...Array.from({ length: 10 }, (_, i) => {
          const way = (i / 10) * Math.PI * 2 + 0.2
          const [a, b] = [Math.cos(way), Math.sin(way)]
          return line([a * 10, b * 10, a * 24, b * 24, a * 38, b * 36], 3, {
            paint: PLUM,
            strength: 0.65,
          })
        }),
      ],
    },
  },
  // The stitches are about to go.
  ...steps(-84, 84, 9).map((y): Shape => {
    const x = Math.sqrt(1 - (y / 126) ** 2) * 62
    return {
      points: limb([x - 9, y - 4, x + 9, y + 4], [2.6, 2.6]),
      colors: [DOWN],
      light: 1.2,
      outer: 2,
    }
  }),
  disc(0, 0, 9, 9, GOLD, { light: 1.4, outer: 3.4 }),
]

/** Gathered up like a sack, with three pillows in it that want to get out. */
const SACK = [
  -40, -118, 0, -128, 44, -118, 70, -76, 104, -22, 138, 44, 132, 96, 84, 122, 0,
  128, -86, 122, -134, 94, -138, 40, -106, -24, -68, -76,
]
export const sack: Glass = [
  ...lace(
    steps(-100, 100, 8).map((x) => [x, 118 - (x / 110) ** 2 * 14] as const),
    17,
  ),
  ...quilted(SACK, 80, { from: 1, plump: 40 }),
  ...(
    [
      [-76, 72, 44],
      [72, 74, 46],
      [0, 46, 50],
    ] as const
  ).map(([x, y, r], i): Shape => ({
    points: [
      -1.1, -0.72, 0, -0.62, 1.1, -0.74, 0.98, 0, 1.1, 0.74, 0, 0.64, -1.1,
      0.72, -0.98, 0,
    ].map((value, at) => value * r + (at % 2 ? y : x)),
    colors: [i === 2 ? CREAM : FRILL],
    light: 1.12,
    outer: 4.5,
    painted: {
      deep: VIOLET,
      high: DOWN_HIGH,
      round: 22,
      strokes: [-0.6, -0.2, 0.2, 0.6].map((part) =>
        line([x + part * r, y - r * 0.6, x + part * r * 0.9, y + r * 0.6], 4, {
          paint: i === 2 ? PEACH : ROSE,
          strength: 0.6,
        }),
      ),
    },
  })),
]

/** Held out by all its corners, and seen from a little below: a roof of cloth. */
const SPREAD = [
  -238, -6, -212, -32, -140, -36, -60, -50, 20, -52, 100, -44, 176, -34, 236,
  -30, 248, -4, 214, 14, 150, 18, 80, 30, 0, 34, -80, 30, -150, 18, -214, 16,
]
export const spread: Glass = [
  ...lace(
    steps(-196, 196, 12).map((x) => [x, 26 - (x / 200) ** 2 * 18] as const),
    18,
  ),
  ...quilted(SPREAD, 92, { low: 0.56, from: 2, plump: 18 }),
]

/** Only the cover, in folds on the floor. */
const EMPTY = [
  -226, 18, -214, -6, -172, -14, -140, -2, -104, -22, -60, -26, -28, -10, 16,
  -28, 64, -30, 98, -12, 138, -20, 190, -12, 220, 6, 222, 22, 150, 26, 60, 28,
  -60, 28, -160, 27,
]
export const empty: Glass = [
  ...lace(
    steps(-200, 200, 13).map((x) => [x, 20] as const),
    13,
  ),
  {
    points: EMPTY,
    colors: PATCHES,
    cut: (x, y) =>
      (((Math.floor((x + y * 1.9) / 74) * 2 +
        Math.floor((x - y * 1.9) / 74) +
        2) %
        5) +
        5) %
      5,
    inner: 3,
    outer: 6.5,
    light: 0.98,
    painted: {
      deep: PLUM,
      round: 13,
      relief: 1.1,
      strokes: [
        line([-142, -1, -120, 10, -126, 22], 5, { paint: PLUM }),
        line([-28, -9, -8, 8, -18, 24], 6, { paint: PLUM }),
        line([98, -11, 84, 6, 96, 22], 5, { paint: PLUM }),
        line([-196, 2, -176, 10, -170, 22], 4, { paint: PLUM }),
        line([160, -8, 172, 6, 166, 20], 4, { paint: PLUM }),
        wash([-100, -10, -64, -14, -44, -2], 9, 0.7, "light"),
        wash([20, -16, 58, -20, 80, -6], 9, 0.7, "light"),
        wash([130, -8, 180, -4], 7, 0.6, "light"),
      ],
    },
  },
]

/** Down that swells out of a seam that has burst. */
export const tear = (size: number): Glass => [
  {
    points: [
      -1.15, 0.1, -0.5, -0.55, 0.1, -0.35, 0.6, -0.65, 1.15, 0, 0.5, 0.5, 0,
      0.32, -0.6, 0.6,
    ].map((value) => value * size),
    colors: [NIGHT],
    light: 0.4,
    outer: 4,
  },
  ...(
    [
      [-0.52, 0.02, 0.42],
      [0.47, -0.02, 0.4],
      [0, -0.2, 0.48],
    ] as const
  ).map(([x, y, r]) =>
    disc(x * size, y * size, r * size, r * size, DOWN, {
      light: 1.25,
      outer: 3,
      painted: downy(
        [
          line(
            [
              (x - r * 0.5) * size,
              (y + r * 0.2) * size,
              x * size,
              (y + r * 0.5) * size,
              (x + r * 0.4) * size,
              (y + r * 0.1) * size,
            ],
            2,
            { paint: LILAC, strength: 0.6 },
          ),
        ],
        r * size * 0.7,
      ),
    }),
  ),
]

/** A corner of the quilt with her arm in it. It points back from her shoulder. */
export const arm = (light: number): Glass =>
  quilted(
    [
      20, -6, 8, -32, -28, -42, -74, -40, -106, -26, -112, 0, -104, 24, -66, 34,
      -26, 40, 10, 26,
    ],
    58,
    { from: 3, outer: 6.5, light, plump: 16 },
  )

/** One of her feathers, which she holds as fingers. It points back too. */
export const quill = (long: number, light: number): Glass => [
  {
    points: [
      10,
      0,
      0,
      -11,
      -long * 0.4,
      -17,
      -long * 0.8,
      -15,
      -long,
      -4,
      -long * 0.96,
      7,
      -long * 0.7,
      15,
      -long * 0.3,
      14,
      2,
      9,
    ],
    colors: [DOWN],
    light,
    outer: 5,
    painted: {
      ...downy(
        [
          line([0, 0, -long * 0.5, -2, -long * 0.9, -1], 3.4, {
            paint: LILAC,
            strength: 0.8,
          }),
          ...between(
            [-long * 0.2, -2, -long * 0.3, 11],
            [-long * 0.75, -2, -long * 0.84, 9],
            4,
            (points) => line(points, 1.8, { paint: LILAC, strength: 0.5 }),
          ),
          // Her cuffs have been dipped in the same pink as her lace.
          wash([-long * 0.92, -12, -long * 0.96, 8], 13, 0.75, FRILL),
        ],
        9,
      ),
      grain: 0,
    },
  },
]

/** The corner that she sits on. */
export const tail: Glass = quilted(
  [20, 26, -18, 26, -52, -2, -74, -40, -40, -38, -4, -32, 24, -22],
  42,
  { from: 4, outer: 6.5, plump: 14 },
)
export const tassel: Glass = [
  ...[-11, 0, 11].map((x): Shape => ({
    points: limb([x * 0.4, 6, x, 28, x * 1.4, 48], [5, 7.5, 4]),
    colors: [GOLD],
    outer: 3.4,
    painted: { deep: RUST, high: "#fff0a0", round: 4 },
  })),
  disc(0, 4, 11, 11, GOLD, {
    light: 1.15,
    outer: 4,
    painted: { deep: RUST, high: "#fff0a0", round: 7 },
  }),
]

/** A leg in a garter, and a web. It hangs from her hip. */
export const leg = (light: number): Glass => [
  {
    points: limb([0, -12, 0, 16, 1, 40], [11, 9, 8]),
    colors: [ORANGE],
    light,
    outer: 5,
    painted: { deep: RUST, high: "#ffd870", round: 7 },
  },
  {
    points: [
      -12, 46, -4, 34, 8, 34, 24, 42, 44, 48, 40, 54, 24, 55, 6, 56, -10, 55,
    ],
    colors: [ORANGE],
    light,
    outer: 5,
    painted: {
      deep: RUST,
      high: "#ffd870",
      round: 8,
      strokes: [
        line([4, 40, 16, 46, 32, 50], 2.6, { paint: RUST, strength: 0.8 }),
        line([2, 42, 6, 48, 12, 54], 2.6, { paint: RUST, strength: 0.8 }),
      ],
    },
  },
]

/** One of the stuffed pads of her neck. */
export const pad = (wide: number, narrow: number, long: number): Glass => [
  {
    points: [
      -wide,
      -2,
      -wide * 1.02,
      -long * 0.4,
      -narrow,
      -long * 0.86,
      -narrow * 0.5,
      -long - 9,
      narrow * 0.5,
      -long - 9,
      narrow,
      -long * 0.86,
      wide * 1.02,
      -long * 0.4,
      wide,
      -2,
      wide * 0.5,
      12,
      -wide * 0.5,
      12,
    ],
    colors: [DOWN],
    light: 1.2,
    outer: 5.5,
    painted: downy(
      [
        ...[-0.5, -0.05, 0.4].map((x, i) =>
          line(
            [
              wide * x,
              -long * (0.28 + (i % 2) * 0.26),
              wide * (x + 0.14),
              -long * (0.16 + (i % 2) * 0.26),
              wide * (x + 0.3),
              -long * (0.3 + (i % 2) * 0.26),
            ],
            2.2,
            { paint: LILAC, strength: 0.6 },
          ),
        ),
        wash([-wide * 0.9, 4, 0, 8, wide * 0.9, 4], 11, 0.5),
      ],
      wide * 0.6,
    ),
  },
]

/** All the pearls she has, and the stone in the middle of them. */
export const pearls: Glass = [
  ...[-38, -27, -14, 14, 27, 38].map((x) =>
    disc(x, 12 - (x / 38) ** 2 * 16, 9.5, 9.5, "#fff4e0", {
      light: 1.4,
      outer: 3.4,
      painted: { deep: LILAC, high: DOWN_HIGH, round: 7 },
    }),
  ),
  {
    points: [-13, 12, 0, 2, 13, 12, 11, 30, 0, 42, -11, 30],
    colors: [TEAL],
    light: 1.35,
    outer: 4,
    painted: {
      deep: "#0a5a80",
      high: "#c8fff0",
      round: 8,
      strokes: [spot(round(4, 16, 3, 4), "#f4fff8")],
    },
  },
]

/** A large soft face, powdered, with a blush on it. */
export const skull: Glass = [
  {
    points: [
      -60, 8, -54, -34, -18, -62, 28, -60, 62, -30, 70, 10, 54, 44, 14, 58, -32,
      50,
    ],
    colors: [DOWN],
    light: 1.24,
    outer: 7,
    painted: {
      ...downy([], 30),
      strokes: [
        // Her eyes are made up, as for the opera.
        wash([-30, -24, -12, -32, 6, -24], 20, 0.6, VIOLET),
        wash([24, -24, 38, -30, 52, -20], 16, 0.6, VIOLET),
        spot(round(-24, 27, 15, 11), "#ff8ab4", { strength: 0.75, soft: 7 }),
        line([-50, 14, -44, 24, -34, 30], 2.4, {
          paint: LILAC,
          strength: 0.55,
        }),
        line([-40, 34, -30, 44, -16, 48], 2.4, {
          paint: LILAC,
          strength: 0.55,
        }),
        line([-6, 42, 6, 50, 22, 48], 2.4, { paint: LILAC, strength: 0.55 }),
        // And a spot for beauty.
        spot(round(2, 33, 3.4, 3.4), NIGHT),
      ],
    },
  },
]

/** The same beak, as it always is, and as bright as it gets before it bites or honks. */
const beakGlass = (isLit: boolean) => ({
  colors: [isLit ? "#ffc848" : ORANGE],
  light: isLit ? 1.55 : 1.1,
})
const beakPaint = (strokes: readonly Stroke[]) => ({
  deep: RUST,
  high: "#ffe27a",
  round: 11,
  strokes,
})
export const upperBeak = (isLit: boolean): Glass => [
  {
    points: [
      -10, 8, -8, -20, 16, -27, 44, -14, 70, -6, 82, 4, 74, 14, 46, 10, 14, 13,
    ],
    ...beakGlass(isLit),
    outer: 6,
    painted: beakPaint([
      spot(
        [14, -13, 24, -12, 27, -7, 17, -7].map((value) => value),
        NIGHT,
      ),
      line([-4, 4, 24, 4, 50, 2, 72, 6], 3, { paint: RUST, strength: 0.7 }),
      wash([8, -18, 34, -11, 58, -4], 7, 0.7, "light"),
    ]),
  },
]
export const lowerBeak = (isLit: boolean): Glass => [
  {
    points: [-10, -8, 18, -5, 44, -4, 66, 2, 56, 13, 30, 17, 4, 15, -10, 7],
    ...beakGlass(isLit),
    outer: 5.5,
    painted: beakPaint([
      line([0, 8, 26, 10, 50, 7], 2.6, { paint: RUST, strength: 0.6 }),
    ]),
  },
]
/** What one sees down her throat, when she means to be heard. */
export const gullet: Glass = [
  {
    points: [-14, -16, 10, -26, 34, -22, 42, 0, 34, 22, 10, 26, -14, 16],
    colors: ["#7a1040"],
    light: 0.55,
    outer: 3,
    painted: {
      deep: NIGHT,
      high: "#d83a70",
      round: 16,
      strokes: [spot(round(-2, 0, 9, 13), NIGHT, { soft: 6 })],
    },
  },
]
export const tongue: Glass = [
  {
    points: [-6, -6, 18, -12, 42, -8, 52, 0, 40, 7, 14, 6, -6, 5],
    colors: ["#ff7aa4"],
    light: 1.2,
    outer: 3,
    painted: {
      deep: "#a02a60",
      high: "#ffd0d8",
      round: 6,
      strokes: [
        line([0, -1, 20, -4, 40, -1], 2.4, { paint: "#a02a60", strength: 0.7 }),
      ],
    },
  },
]

const EYES = {
  at: [
    [-13, -8],
    [35, -8],
  ],
  size: 19,
  color: "#ffbe30",
  high: "#fff8c0",
} as const
export const eyeLooks = {
  idle: lamps(EYES, "calm"),
  sly: lamps(EYES, "sly"),
  angry: lamps(EYES, "angry"),
  wide: lamps(EYES, "wide"),
  tired: lamps(EYES, "tired"),
  dazed: lamps(EYES, "dazed"),
  shut: lamps(EYES, "shut"),
  hurt: lamps(EYES, "shut"),
}

/** A brow that has been drawn on. It says more than her eyes do. */
export const brow: Glass = [
  {
    points: [-21, 5, -14, -5, 2, -10, 20, -3, 23, 4, 4, 0, -10, 2],
    colors: ["#6a2aa8"],
    light: 0.8,
    outer: 2.6,
    painted: { deep: NIGHT, high: LILAC, round: 4 },
  },
]

/** What she looks down on everybody through. */
export const lorgnette: Glass = [
  ...EYES.at.map(([x, y]): Shape => ({
    points: [
      ...ellipse(x, y, 27, 27, 24),
      x + 27,
      y,
      ...ellipse(x, y, 20.5, -20.5, 24),
      x + 20.5,
      y,
    ],
    colors: [GOLD],
    isSharp: true,
    light: 1.3,
    outer: 3.4,
    painted: { deep: RUST, high: "#fff6b0", round: 3 },
  })),
  {
    points: limb([-36, 8, -48, 36, -56, 66], [4.5, 4.5, 7]),
    colors: [GOLD],
    light: 1.2,
    outer: 3.4,
    painted: { deep: RUST, high: "#fff6b0", round: 4 },
  },
]

/** A cap for the night, as she is a quilt. */
export const cap: Glass = [
  {
    points: [
      -58, 4, -72, -26, -46, -58, 0, -70, 42, -58, 62, -28, 56, 4, 0, -6,
    ],
    colors: [LILAC],
    cut: alongLines([-26, 10, -34, -30, -14, -80], [24, 10, 30, -30, 14, -80]),
    light: 1.02,
    outer: 6.5,
    painted: {
      deep: PLUM,
      high: "#ffd8f4",
      round: 26,
      strokes: [
        ...between(
          [-46, -2, -50, -28, -30, -52],
          [46, -2, 50, -28, 28, -52],
          6,
          (points) => line(points, 3, { paint: PLUM, strength: 0.45 }),
        ),
      ],
    },
  },
  ...lace(
    steps(-60, 58, 6).map((x) => [x, 4 - (1 - (x / 60) ** 2) * 9] as const),
    15.5,
  ),
]
export const crown: Glass = [
  {
    points: [-27, 9, -35, -26, -17, -9, 0, -38, 17, -9, 35, -26, 27, 9],
    colors: [GOLD],
    isSharp: true,
    light: 1.3,
    outer: 5,
    painted: {
      deep: RUST,
      high: "#fff8b0",
      round: 9,
      strokes: [line([-24, 4, 0, 6, 24, 4], 2.6, { paint: RUST })],
    },
  },
  disc(0, -4, 6.5, 6.5, TEAL, { light: 1.6, outer: 2.6 }),
]

/** A lock of down that has come loose. */
export const fluff: Glass = [
  {
    points: [
      -26, 4, -30, -12, -14, -24, 2, -18, 16, -28, 30, -12, 26, 6, 12, 14, -4,
      10, -16, 16,
    ],
    colors: [DOWN],
    light: 1.25,
    outer: 3.6,
    painted: downy(
      [
        line([-16, 2, -6, -8, 4, 0], 2.4, { paint: LILAC, strength: 0.6 }),
        line([6, -8, 14, -16, 22, -8], 2.4, { paint: LILAC, strength: 0.6 }),
      ],
      11,
    ),
  },
]

/** A streak of her own glass, behind whatever flies. It points back from its 0, 0. */
const streak = (points: readonly number[], color: string): Shape => ({
  points,
  colors: [color],
  light: 1.2,
  outer: NO_LEAD,
  isSharp: false,
  painted: { deep: PLUM, high: DOWN_HIGH, round: 8, relief: 0.6 },
})
/** For who flies on: all her colors, drawn out behind her. */
export const wake: Glass = [
  streak([0, -46, -90, -50, -210, -36, -96, -30, 0, -24], ROSE),
  streak([10, -22, -110, -24, -260, -6, -110, -4, 10, 4], CREAM),
  streak([0, 4, -90, 4, -190, 18, -90, 22, 0, 26], VIOLET),
]
/** For who falls with all her width, as seen from the same place. */
export const gusts: Glass = (
  [
    [-130, 120, ROSE],
    [-62, 170, CREAM],
    [8, 130, VIOLET],
    [84, 190, CREAM],
    [176, 150, ROSE],
    [262, 110, VIOLET],
  ] as const
).map(([x, long, color]) =>
  streak(
    [
      x - 9,
      -70,
      x - 6,
      -70 - long * 0.5,
      x,
      -90 - long,
      x + 6,
      -70 - long * 0.5,
      x + 9,
      -70,
    ],
    color,
  ),
)
/** For her neck as it comes over and down: a sickle of cream, from behind to the floor. */
export const sickle: Glass = [
  streak(
    [
      -96, -226, -30, -262, 56, -250, 128, -196, 172, -118, 184, -36, 148, -112,
      92, -174, 30, -210, -36, -220,
    ],
    DOWN,
  ),
  streak(
    [
      -20, -214, 50, -198, 104, -148, 146, -82, 160, -30, 118, -94, 66, -146, 6,
      -180,
    ],
    ORANGE,
  ),
]
