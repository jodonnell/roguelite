import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { flipped, limb, soften, starOf } from "../glass/shapes"

/*
 * What the hunter is cut from: a purse that got tired of waiting to be filled. Plum
 * outside, cloth of gold inside, and shut with a gilt cord.
 */

const PLUM = "#4d2182"
const PLUM_DEEP = "#140836"
const PLUM_LIGHT = "#a873e6"
const GILT = "#e2a22e"
const GILT_DEEP = "#7a3a3c"
const GILT_LIGHT = "#fff0a0"
const LINING = "#ffc23c"
const IVORY = "#f4e2c2"
const IVORY_DEEP = "#8a6a9e"
const NIGHT = "#170a30"

const turned = (strokes: readonly Stroke[]): Stroke[] =>
  strokes.map((stroke) => ({ ...stroke, points: flipped(stroke.points) }))

const gilt = (strokes: readonly Stroke[] = []) => ({
  deep: GILT_DEEP,
  high: GILT_LIGHT,
  round: 7,
  strokes,
})

/**
 * A wing as it hangs folded around the body, from its shoulder at 0, 0. Its hem ends
 * in points, as that of a bat does, and is bound with gilt.
 */
const wingPoints = [
  -34, -12, -8, -20, 22, -12, 44, 14, 56, 54, 56, 96, 44, 132, 34, 122, 22, 156,
  8, 136, -12, 172, -22, 138, -34, 150, -36, 100, -40, 40,
]
export const wing = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  const brushed: Stroke[] = [
    // The fingers of the wing, over which it is stretched.
    ...between(
      [-18, -8, -26, 60, -24, 134],
      [22, -8, 46, 50, 42, 126],
      4,
      (points) => line(points, 4, { width: [4.4, 3.4, 2.4, 1.6] }),
    ),
    ...between([-10, 0, -14, 60, -12, 130], [20, 8, 34, 56, 30, 118], 3, (p) =>
      wash(p, 9, 0.35, "light"),
    ),
    wash([-34, -4, 0, -10, 36, 6], 22, 0.55),
  ]
  return [
    {
      points: at(wingPoints),
      colors: [PLUM, "#3f1a70"],
      light: 1.3,
      outer: 6,
      inner: 3,
      cut: alongLines(at([6, -24, 14, 60, 8, 180])),
      painted: {
        deep: PLUM_DEEP,
        high: PLUM_LIGHT,
        round: 26,
        hatch: 0.12,
        grain: Math.PI / 2,
        strokes: way > 0 ? brushed : turned(brushed),
      },
    },
    // The gilt hem along the edge where the two wings meet.
    {
      points: at([
        -34, -10, -26, -14, -30, 40, -27, 100, -25, 136, -34, 148, -37, 100,
        -41, 40,
      ]),
      colors: [GILT],
      light: 1.35,
      outer: 3,
      painted: gilt(),
    },
  ]
}

/** What the wings hide: cloth of gold, sewn all over with coins. */
export const lining: Glass = [
  {
    points: [
      -30, -58, 30, -58, 88, -72, 150, -92, 166, -40, 162, 26, 130, 14, 116, 74,
      76, 56, 56, 108, 24, 86, 0, 118, -24, 86, -56, 108, -76, 56, -116, 74,
      -130, 14, -162, 26, -166, -40, -150, -92, -88, -72,
    ],
    colors: [LINING, "#f0a42c", "#ffb634"],
    light: 1.5,
    outer: 6,
    inner: 2.8,
    cut: alongLines(
      [-60, -90, -84, 100],
      [-22, -90, -30, 120],
      [22, -90, 30, 120],
      [60, -90, 84, 100],
    ),
    painted: {
      deep: "#b0521e",
      high: "#fff6b8",
      round: 30,
      depth: 0.8,
      strokes: [
        ...[-34, 2, 38].flatMap((y, row) =>
          Array.from({ length: 9 - row }, (_, i) => {
            const x = (i - (8 - row) / 2) * (33 - row * 2)
            return line([x - 13, y - 4, x, y + 11, x + 13, y - 4], 2.6, {
              paint: "#a8481c",
              width: [3.4],
              strength: 0.9,
            })
          }),
        ),
        wash([-150, -70, -80, -56, 0, -48, 80, -56, 150, -70], 18, 0.4),
      ],
    },
  },
]

/** The gathered neck of the purse, which stands up around its chin. */
export const ruff: Glass = [
  {
    points: [
      -50, -14, -42, -28, -31, -16, -21, -32, -10, -18, 2, -34, 13, -18, 25,
      -32, 34, -16, 46, -27, 52, -12, 38, 8, 20, 15, 0, 17, -20, 15, -38, 8,
    ],
    colors: [PLUM, "#5c2a94"],
    light: 1.35,
    outer: 5,
    inner: 2.6,
    cut: (x) => Math.floor((x + 52) / 21),
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: 10,
      strokes: between(
        [-14, 12, -26, -4, -36, -22],
        [16, 12, 28, -4, 42, -20],
        6,
        (points) => line(points, 2.6, { strength: 0.65 }),
      ),
    },
  },
  {
    points: [-32, 5, 0, 11, 32, 5, 34, 14, 0, 21, -34, 14],
    colors: [GILT],
    light: 1.35,
    outer: 3.4,
    painted: gilt(
      along([-30, 10, 0, 16, 30, 10], 9, (x, y) =>
        line([x - 2, y - 5, x + 3, y + 5], 2, { strength: 0.6 }),
      ),
    ),
  },
]

/** The end of the cord that it is shut with. */
export const cord: Glass = [
  {
    points: [-2.4, 0, 2.4, 0, 3, 26, -3, 26],
    colors: [GILT],
    light: 1.3,
    outer: 2.6,
    painted: gilt(),
  },
  {
    points: round(0, 34, 9, 10),
    colors: [LINING],
    light: 1.5,
    outer: 3.2,
    painted: gilt([line(ring(0, 34, 5, 5.6), 1.6, { width: [1.4] })]),
  },
]

/** It hears a coin drop three rooms away, and knows which side is up. */
export const ear = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  return [
    {
      points: at([
        -10, 20, -10, -14, -2, -44, 14, -70, 34, -88, 44, -78, 50, -50, 46, -22,
        34, 4, 16, 24,
      ]),
      colors: [IVORY],
      light: 1.3,
      outer: 5.5,
      painted: {
        deep: IVORY_DEEP,
        high: "#fffbe6",
        round: 9,
        strokes: [wash(at([-8, 14, 16, 12]), 14, 0.5, "#9a6aa8")],
      },
    },
    {
      points: at([
        0, 10, 0, -12, 8, -38, 22, -60, 35, -74, 40, -50, 36, -24, 26, -2, 12,
        14,
      ]),
      colors: [PLUM, "#6a2f92"],
      light: 1.3,
      outer: 3,
      inner: 2.4,
      cut: alongLines(at([10, 20, 18, -30, 36, -80])),
      painted: {
        deep: PLUM_DEEP,
        high: "#ffb0a0",
        round: 10,
        strokes: [
          wash(at([0, 10, 18, 6]), 16, 0.6),
          ...between(
            at([4, 4, 10, -28, 33, -68]),
            at([22, 2, 33, -22, 38, -52]),
            3,
            (points) => line(points, 3, { paint: GILT, width: [3, 2.4, 1.4] }),
          ),
        ],
      },
    },
  ]
}

/** A long pale face, and what is left of its hair, combed back. */
export const skull: Glass = [
  {
    points: [
      -44, -26, -30, -50, 0, -60, 30, -52, 45, -28, 44, 0, 32, 24, 20, 44, 7,
      54, -8, 44, -26, 22, -42, 2,
    ],
    colors: [IVORY],
    light: 1.42,
    outer: 6,
    painted: {
      deep: IVORY_DEEP,
      high: "#fffbe6",
      round: 32,
      depth: 0.8,
      strokes: [
        // Hollow cheeks, and a long nose for what others have.
        wash([-36, 6, -22, 24, -8, 40], 11, 0.6, "#8a5aa4"),
        wash([40, 6, 32, 20, 22, 38], 8, 0.45, "#8a5aa4"),
        line([11, -10, 17, 6, 20, 14, 12, 17], 3, { strength: 0.65 }),
        // It has seen prices rise for four hundred years.
        line([-14, -38, 6, -34, 26, -38], 2, { strength: 0.35 }),
        line([-8, -44, 6, -41, 20, -44], 1.8, { strength: 0.3 }),
      ],
    },
  },
  {
    points: [
      -45, -22, -42, -46, -20, -64, 2, -70, 26, -64, 44, -46, 47, -22, 36, -42,
      20, -54, 4, -46, -14, -54, -32, -42,
    ],
    colors: [NIGHT, "#2a145c"],
    light: 1.2,
    outer: 4.5,
    inner: 0,
    cut: (x) => (x < 4 ? 0 : 1),
    painted: {
      deep: "#0c0420",
      high: "#7a5ad0",
      round: 9,
      strokes: between(
        [-38, -36, -24, -52, 0, -62],
        [42, -36, 28, -52, 6, -62],
        2,
        (points) => line(points, 2.2, { paint: "light", strength: 0.4 }),
      ),
    },
  },
]

/** Eyes like two coins at the bottom of a well. */
export const eyesIn = (look: Look, pupil?: string): Glass => {
  const isRed = pupil !== undefined
  const eye = {
    color: isRed ? "#ff4a24" : "#ffc02e",
    high: isRed ? "#ffc070" : "#fff8b8",
    dark: "#3a1a54",
    pupil,
    hasLash: true,
  }
  return [
    ...lampEye({ ...eye, x: -13, y: -10, size: 12.5, inward: 1 }, look),
    ...lampEye({ ...eye, x: 29, y: -10, size: 11.5, inward: -1 }, look),
  ]
}

/** One of its fangs is of gold. It is the one that it is proud of. */
const fang = (x: number, y: number, long: number, color: string): Shape => ({
  points: [x - 4.4, y, x + 4.4, y, x + 0.4, y + long],
  colors: [color],
  isSharp: true,
  light: 1.65,
  outer: 1.6,
})
export const smirk: Glass = [
  {
    points: [-12, 21, 4, 27, 22, 25, 34, 17, 32, 24, 22, 32, 4, 34, -8, 28],
    colors: [NIGHT],
    light: 0.5,
    outer: 1.4,
    painted: {},
  },
  fang(0, 26, 12, "#fffbe6"),
  fang(20, 26, 13, "#ffc62e"),
]
export const open = (tall: number): Glass => [
  {
    points: round(9, 27 + tall / 3, 16, tall),
    colors: [NIGHT],
    light: 0.5,
    outer: 2.6,
    painted: {},
  },
  fang(0, 28 - tall / 3, 14, "#fffbe6"),
  fang(18, 28 - tall / 3, 15, "#ffc62e"),
]

/** A plaster on its brow, once it has lost half of its health. */
export const plaster: Glass = [
  [-26, -44, 10, -20],
  [-22, -18, 6, -46],
].map((points) => ({
  points: limb(points, [13, 13]),
  colors: ["#ffb6a0"],
  isSharp: true,
  light: 1.5,
  outer: 3.6,
  painted: { deep: "#c0605a", high: "#fff0e0", round: 5 },
}))

/** Out of breath, with its tongue out. */
export const pants: Glass = [
  ...open(12),
  {
    points: [4, 32, 18, 32, 21, 48, 15, 58, 7, 56, 3, 46],
    colors: ["#ff8a9a"],
    light: 1.4,
    outer: 2.6,
    painted: { deep: "#a03a5a", high: "#ffd0d0", round: 6 },
  },
]

/** What it has instead of a body: the purse itself, gathered at its neck, round below. */
export const sack: Glass = [
  {
    points: [
      -20, -76, 20, -76, 25, -52, 38, -24, 41, 0, 28, 18, 0, 23, -28, 18, -41,
      0, -38, -24, -25, -52,
    ],
    colors: ["#5a2a94", "#43206e"],
    light: 1.35,
    outer: 6,
    inner: 2.8,
    cut: alongLines([12, -90, 16, -30, 14, 30]),
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: 26,
      hatch: 0.1,
      strokes: [
        // Folds, from where it is drawn together.
        ...between(
          [-15, -74, -24, -40, -27, 6],
          [15, -74, 24, -40, 27, 6],
          5,
          (points) => line(points, 3.4, { width: [3.6, 3, 1.6, 0.6] }),
        ),
        wash([-24, 12, 0, 17, 24, 12], 12, 0.5),
      ],
    },
  },
]

/** An arm in a narrow sleeve, from its joint at 0, 0 down. */
export const sleeve: Glass = [
  {
    points: [-9, -7, 0, -11, 9, -7, 8, 20, 7, 46, 0, 50, -7, 46, -8, 20],
    colors: [PLUM],
    light: 1.35,
    outer: 4.4,
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: 8,
      strokes: [line([-4, 0, -3, 40], 2.4, { strength: 0.5 })],
    },
  },
]
export const cuff: Glass = [
  {
    points: [-7, -6, 0, -9, 7, -6, 9, 20, 12, 40, 0, 44, -12, 40, -9, 20],
    colors: [PLUM, "#5c2a94"],
    light: 1.35,
    outer: 4.4,
    painted: { deep: PLUM_DEEP, high: PLUM_LIGHT, round: 8 },
  },
  {
    points: [-13, 32, 0, 36, 13, 32, 14, 42, 0, 47, -14, 42],
    colors: [GILT],
    light: 1.4,
    outer: 3.4,
    painted: gilt(),
  },
]

/** Long fingers, each with a nail that has never done any work. They point down. */
const finger = (points: readonly number[], wide = 6): Shape => ({
  points: limb(points, [wide, wide * 0.8, 1.8]),
  colors: [IVORY],
  light: 1.42,
  outer: 3.4,
  painted: { deep: IVORY_DEEP, high: "#fffbe6", round: 5 },
})
const palm: Shape = {
  points: round(0, 6, 11, 10),
  colors: [IVORY],
  light: 1.4,
  outer: 3.4,
  painted: { deep: IVORY_DEEP, high: "#fffbe6", round: 8 },
}
const coinAt = (x: number, y: number, r: number): Shape => ({
  points: round(x, y, r),
  colors: [LINING],
  light: 1.6,
  outer: 3.2,
  painted: gilt([line(ring(x, y, r * 0.55), 1.8, { width: [1.6] })]),
})
export const hands = {
  /** All its fingers are out, to get hold of something. */
  open: [
    finger([-4, 6, -20, 16, -26, 34]),
    finger([-2, 8, -9, 30, -8, 50]),
    finger([2, 8, 8, 30, 10, 50]),
    finger([4, 6, 20, 18, 27, 34]),
    palm,
  ],
  /** They hold on to what they have. */
  grip: [
    finger([-6, 4, -12, 16, -3, 25], 6.5),
    finger([0, 6, -2, 20, 7, 28], 6.5),
    finger([6, 4, 9, 16, 15, 20], 6),
    palm,
  ],
  /** Between two of them it has a coin. */
  coin: [
    finger([-5, 6, -15, 18, -6, 32]),
    coinAt(1, 38, 11),
    finger([5, 6, 15, 18, 7, 32]),
    finger([7, 4, 22, 12, 30, 24], 5),
    palm,
  ],
} satisfies Record<string, Glass>

/** Thin legs in striped stockings, from the joint at 0, 0 down. */
const stocking = (long: number, wide: number): Glass => [
  {
    points: [
      -wide,
      -4,
      0,
      -8,
      wide,
      -4,
      wide * 0.72,
      long,
      0,
      long + 4,
      -wide * 0.72,
      long,
    ],
    colors: [GILT, PLUM],
    light: 1.3,
    outer: 4.2,
    inner: 0,
    cut: (_, y) => Math.floor((y + 40) / 9) % 2,
    painted: { deep: PLUM_DEEP, high: GILT_LIGHT, round: 7 },
  },
]
export const thigh = stocking(46, 8.5)
export const shin = stocking(42, 7)
/** With a point and a buckle. Its ankle is at 0, 0, and its sole 10 below. */
export const shoe: Glass = [
  {
    points: [
      -11, -5, 2, -8, 12, 0, 26, 3, 41, -4, 36, 6, 24, 10, -9, 10, -13, 4,
    ],
    colors: ["#35156a"],
    light: 1.25,
    outer: 4,
    painted: { deep: "#0c0420", high: PLUM_LIGHT, round: 6 },
  },
  {
    points: [3, -6, 13, -3, 12, 6, 2, 5],
    colors: [GILT],
    light: 1.5,
    outer: 2.6,
    painted: gilt(),
  },
]

/** The wing, as far as its wrist: from its shoulder at 0, 0 to the right. */
export const WRIST = [66, -41] as const
export const armOfWing = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  return [
    {
      points: at([
        0, -16, 26, -30, 58, -48, 70, -50, 76, -38, 82, -2, 76, 40, 57, 17, 38,
        37, 24, 16, 2, 26,
      ]),
      colors: [PLUM, "#6a34a8"],
      light: 1.5,
      outer: 6,
      inner: 2.6,
      cut: alongLines(at([30, -60, 46, 50])),
      painted: {
        deep: PLUM_DEEP,
        high: PLUM_LIGHT,
        round: 16,
        hatch: 0.1,
        strokes: [
          // Its veins are of leaf gold.
          ...[
            [6, -8, 34, -24, 66, -41],
            [66, -41, 74, -4, 75, 32],
            [66, -41, 48, -12, 38, 30],
          ].map((points) =>
            line(at(points), 5, {
              paint: GILT,
              width: [5, 4, 2.8, 1.6],
              strength: 0.95,
            }),
          ),
          wash(at([2, -8, 4, 20]), 26, 0.6),
        ],
      },
    },
  ]
}
/** And from there on: two long panes, the outer one of leaf gold. */
export const handOfWing = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  const cuts = alongLines(at([-4, -14, 30, 20, 47, 70]))
  return [
    {
      points: at([
        -9, 0, -4, -12, 8, -12, 50, 0, 98, 30, 74, 34, 62, 68, 42, 50, 22, 84,
        12, 56, 2, 78, -4, 40,
      ]),
      colors: way > 0 ? [LINING, PLUM] : [PLUM, LINING],
      light: 1.5,
      outer: 6,
      inner: 2.6,
      cut: (x, y) => cuts(x, y),
      painted: {
        deep: "#7a3a86",
        high: "#ffe9a8",
        round: 14,
        strokes: [
          [0, -4, 48, 8, 92, 28],
          [0, -2, 36, 26, 60, 62],
          [0, 0, 16, 34, 22, 76],
        ].map((points) =>
          line(at(points), 5, {
            paint: GILT_DEEP,
            width: [5, 3.8, 2.4, 1.2],
            strength: 0.8,
          }),
        ),
      },
    },
    // The claw at its wrist.
    {
      points: at([-7, -2, -4, -14, 6, -26, 5, -12, 8, -3, 0, 4]),
      colors: [IVORY],
      light: 1.45,
      outer: 3.6,
      painted: { deep: IVORY_DEEP, high: "#fffbe6", round: 5 },
    },
  ]
}

/** Its jaw drops, and there is more room in there than there should be. */
export const maw: Glass = [
  {
    points: [-22, 20, -18, 52, -4, 80, 10, 86, 24, 78, 36, 50, 38, 18, 8, 26],
    colors: [IVORY],
    light: 1.4,
    outer: 5,
    painted: { deep: IVORY_DEEP, high: "#fffbe6", round: 10 },
  },
  {
    points: [-15, 20, 8, 15, 31, 18, 29, 48, 20, 70, 9, 77, -2, 71, -12, 50],
    colors: [NIGHT],
    light: 0.5,
    outer: 3,
    painted: {},
  },
  {
    points: [-3, 62, 4, 50, 10, 54, 17, 49, 22, 60, 18, 69, 9, 74, 1, 70],
    colors: ["#ff8a9a"],
    light: 1.4,
    outer: 2.4,
    painted: { deep: "#a03a5a", high: "#ffd0d0", round: 6 },
  },
  fang(-5, 19, 24, "#fffbe6"),
  fang(7, 18, 11, "#fffbe6"),
  fang(23, 18, 26, "#ffc62e"),
]
/** It has hit something harder than itself. */
export const grit: Glass = [
  {
    points: [-13, 22, 10, 27, 33, 20, 32, 37, 10, 43, -11, 37],
    colors: ["#fffbe6"],
    light: 1.5,
    outer: 3,
    painted: {
      deep: IVORY_DEEP,
      high: "#ffffff",
      round: 4,
      strokes: [
        line([-12, 30, 10, 35, 32, 28], 2.4, { width: [2.2] }),
        ...[-3, 7, 17, 25].map((x) =>
          line([x, 24, x + 1, 40], 2, { width: [1.8] }),
        ),
      ],
    },
  },
]

/** Its pupils are coins. */
export const greedy: Glass = [
  [-13, 12.5] as const,
  [29, 11.5] as const,
].flatMap(([x, size]): Shape[] => [
  {
    points: round(x, -10, size * 1.5, size * 1.55),
    colors: ["#3a1a54"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
  { ...coinAt(x, -10, size * 1.3), light: 1.75, outer: 2.6 },
])

/** What flashes in its eyes just before it lets go. */
export const glints: Glass = [
  [-13, -10, 62],
  [29, -10, 52],
].map(([x, y, long]) => ({
  points: starOf(x, y, long, long * 0.2, 4),
  colors: ["#fff3b0"],
  isSharp: true,
  light: 1.9,
  outer: 0,
  painted: { deep: "#ffc62e", high: "#ffffff", round: 3 },
}))

/** What is seen of it while it goes too fast: its own glass, drawn out. */
const drawnOut = (
  points: readonly number[],
  colors: readonly string[],
  cut: Shape["cut"],
  strokes: readonly Stroke[],
): Shape => ({
  points: soften(points),
  colors,
  light: 1.5,
  outer: 5,
  inner: 2.6,
  cut,
  painted: { deep: "#5a2a94", high: GILT_LIGHT, round: 12, strokes },
})
/** Behind it, from its feet on, as it goes head first. */
export const streak: Glass = [
  drawnOut(
    [
      -58, 0, -30, -26, 0, -34, 30, -26, 58, 0, 50, 90, 30, 190, 22, 120, 6,
      240, -6, 130, -26, 206, -34, 100, -52, 80,
    ],
    [PLUM_LIGHT, LINING, PLUM],
    (x) => (x < -20 ? 0 : x < 18 ? 1 : 2),
    [
      line([-40, 0, -38, 80, -28, 180], 5, { paint: GILT_LIGHT }),
      line([2, -10, 4, 100, 5, 220], 6, { paint: "#fffbe0" }),
      line([40, 0, 40, 80, 28, 170], 5, { paint: GILT_LIGHT }),
    ],
  ),
]
/** Both sides of the purse, as they clap together around whoever is in it. */
export const clap: Glass = ([-1, 1] as const).map((way) => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  return drawnOut(
    at([
      20, -120, 100, -106, 150, -50, 160, 14, 140, 70, 92, 108, 20, 118, 62, 84,
      52, 66, 88, 44, 70, 20, 98, -2, 68, -24, 86, -48, 50, -66, 62, -88,
    ]),
    [LINING, "#ffdc62"],
    (_, y) => (y < 0 ? 0 : 1),
    [
      line(at([60, -104, 128, -62, 146, 4, 122, 62, 62, 104]), 7, {
        paint: "#fffbe0",
      }),
      // Each half of it has teeth, as its jaws do.
      line(at([40, -104, 104, -66, 122, 2, 102, 60, 40, 106]), 6, {
        paint: PLUM,
      }),
    ],
  )
})
/** The way of its arm, over its head and down before it. Its shoulder is at 0, 0. */
export const arc: Glass = [
  drawnOut(
    [
      -96, -66, -50, -112, 10, -128, 70, -108, 112, -60, 124, 0, 106, 50, 96, 0,
      78, -48, 40, -82, 0, -94, -48, -86,
    ],
    [PLUM_LIGHT, LINING],
    (x) => (x < 20 ? 0 : 1),
    [line([-70, -88, 0, -112, 74, -82, 112, 0], 6, { paint: "#fffbe0" })],
  ),
]

/**
 * What it goes through from one shape to the other: nothing but a purse, shut, and
 * somebody looks out at its top.
 */
export const pouch: Glass = [
  {
    points: [
      -30, -44, -46, -70, -26, -62, -18, -82, -4, -66, 10, -84, 20, -63, 40,
      -74, 30, -44, 0, -36,
    ],
    colors: [PLUM, "#5c2a94"],
    light: 1.35,
    outer: 5.5,
    inner: 2.6,
    cut: (x) => Math.floor((x + 52) / 24),
    painted: { deep: PLUM_DEEP, high: PLUM_LIGHT, round: 10 },
  },
  {
    points: [
      -22, -42, 22, -42, 46, -14, 58, 22, 50, 52, 24, 66, 0, 68, -24, 66, -50,
      52, -58, 22, -46, -14,
    ],
    colors: ["#6a34a8", "#4d2182"],
    light: 1.4,
    outer: 6.5,
    inner: 3,
    cut: alongLines([10, -60, 24, 10, 14, 80]),
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: 34,
      hatch: 0.1,
      strokes: [
        ...between(
          [-18, -38, -40, 0, -40, 40],
          [18, -38, 40, 0, 40, 40],
          6,
          (points) => line(points, 4, { width: [4, 3, 1.6, 0.6] }),
        ),
        wash([-40, 48, 0, 58, 40, 48], 18, 0.45),
      ],
    },
  },
  {
    points: [-28, -47, 0, -41, 28, -47, 30, -36, 0, -29, -30, -36],
    colors: [GILT],
    light: 1.5,
    outer: 4,
    painted: gilt(),
  },
]
/** Who looks out between the folds. */
export const peeps: Glass = [
  {
    points: round(4, 6, 36, 19),
    colors: [NIGHT],
    light: 0.5,
    outer: 4,
    painted: {},
  },
  ...lampEye(
    {
      x: -11,
      y: 6,
      size: 10,
      inward: 1,
      color: "#ffc02e",
      high: "#fff8b8",
    },
    "calm",
  ),
  ...lampEye(
    {
      x: 20,
      y: 6,
      size: 9.5,
      inward: -1,
      color: "#ffc02e",
      high: "#fff8b8",
    },
    "calm",
  ),
]
export const COLORS = [PLUM, GILT, LINING, IVORY, PLUM_LIGHT]
