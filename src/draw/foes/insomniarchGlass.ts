import {
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb, soften, starOf } from "../glass/shapes"

/*
 * The glass of the Insomniarch, piece by piece. How it is put together and moves is in
 * `insomniarch.ts` and `insomniarchBody.ts`.
 */

/** Flannel that was washed three hundred times, in moonlight. */
export const GOWN = "#b9cdf2"
const GOWN_DEEP = "#4a3c9a"
const GOWN_HIGH = "#fff8e2"
export const BRASS = "#f0b040"
const BRASS_DEEP = "#8a3a5c"
const BRASS_HIGH = "#fff4b8"
const SKIN = "#e8cfe0"
const SKIN_DEEP = "#7a55b0"
const MASK = "#3c2a86"
export const BEARD = "#f6efe4"
export const CAP = "#7c62cc"
const NIGHT = "#1a0a2c"
const VELVET = "#5a4ac8"
const LEAD = { outer: 7 }

const flannel = (strokes: readonly Stroke[] = [], round = 24) => ({
  deep: GOWN_DEEP,
  high: GOWN_HIGH,
  round,
  hatch: 0.1,
  strokes,
})
const brass = (strokes: readonly Stroke[] = [], round = 12) => ({
  deep: BRASS_DEEP,
  high: BRASS_HIGH,
  round,
  strokes,
})

/** One great bell of a nightshirt, from his hips down. Little moons are sewn on at its hem. */
export const skirt: Glass = [
  {
    points: soften([
      -44, -108, 0, -118, 44, -108, 58, -66, 74, -17, 92, 24, 84, 37, 54, 30,
      28, 39, -4, 32, -36, 40, -64, 31, -90, 37, -94, 23, -76, -19, -58, -66,
    ]),
    colors: [GOWN, "#a6bdea"],
    light: 1.22,
    cut: alongLines(
      [-20, -122, -32, -30, -46, 70],
      [20, -122, 34, -24, 42, 70],
    ),
    inner: 3.4,
    ...LEAD,
    painted: flannel(
      [
        ...between(
          [-30, -104, -50, -20, -70, 40],
          [30, -104, 52, -20, 70, 40],
          4,
          (points) => line(points, 3, { strength: 0.4 }),
        ),
        wash([-86, 26, -36, 32, 18, 30, 82, 28], 16, 0.35),
        ...[-70, -36, 0, 38, 70].map((x, i) =>
          line(ring(x, 10 + (i % 2) * 6, 7, 7, 0.9, 4.6), 3.6, {
            paint: "#ffd878",
            width: [1.5, 4.5, 1.5],
          }),
        ),
      ],
      34,
    ),
  },
]

const skin = (strokes: readonly Stroke[] = [], deepest = 9) => ({
  deep: SKIN_DEEP,
  high: GOWN_HIGH,
  round: deepest,
  strokes,
})

/** Bare, as his slippers can be heard. It stands on its heel. */
export const foot: Glass = [
  {
    points: soften([-17, -24, 8, -26, 24, -15, 50, -11, 58, -2, 40, 0, -19, 0]),
    colors: [SKIN],
    light: 1.25,
    outer: 6,
    painted: skin([
      line([40, -11, 38, -3], 2.4),
      line([49, -9, 47, -2], 2.4),
      line([31, -12, 30, -4], 2.2),
      wash([-12, -4, 10, -3, 30, -2], 6, 0.3),
    ]),
  },
]

/** A thin old leg from its ankle up, with a knee that has knelt on cold floors. */
export const shin: Glass = [
  {
    points: limb([0, 6, 2, -20, 5, -44, 0, -72, -2, -100], [9, 10, 14, 12, 13]),
    colors: [SKIN],
    light: 1.15,
    outer: 5.5,
    painted: skin(
      [
        line(ring(6, -46, 7, 7, -1, 2), 2.6, { strength: 0.7 }),
        line([-4, -14, -3, -30], 2.2, { strength: 0.5 }),
      ],
      7,
    ),
  },
]

/** His upper arm, in a sleeve that was cut for a stouter king. */
export const upper: Glass = [
  {
    points: soften([
      -17, -10, 14, -12, 21, 24, 19, 66, 9, 82, -12, 82, -20, 62, -20, 24,
    ]),
    colors: [GOWN],
    light: 1.34,
    ...LEAD,
    painted: flannel(
      [
        line([-6, 4, -9, 34, -6, 66], 2.8, { strength: 0.6 }),
        line([8, 60, -4, 66, -14, 62], 2.6, { strength: 0.5 }),
      ],
      11,
    ),
  },
]
/** And from his elbow on, as wide as a bell, so that it falls back when he lifts it. */
export const fore: Glass = [
  {
    points: soften([-8, 52, 8, 52, 9, 82, -9, 82]),
    colors: [SKIN],
    light: 1.2,
    outer: 5,
    painted: skin([], 6),
  },
  {
    points: soften([
      -13, -12, 12, -12, 19, 16, 32, 56, 12, 66, -14, 66, -33, 58, -19, 16,
    ]),
    colors: [GOWN],
    light: 1.42,
    ...LEAD,
    painted: flannel(
      [
        line([-4, 0, -9, 28, -18, 54], 2.8, { strength: 0.6 }),
        line([5, 2, 9, 28, 14, 54], 2.6, { strength: 0.4 }),
        line([-28, 52, 0, 59, 27, 50], 4, { paint: "#ffd878", width: [3.4] }),
      ],
      11,
    ),
  },
]

const palm = [-13, -6, 12, -7, 17, 8, 12, 24, -4, 27, -15, 16]
/** Hands with long fingers. They hang down from the wrist, and their thumb is ahead. */
const handOf = (fingers: Glass): Glass => [
  ...fingers,
  {
    points: soften(palm),
    colors: [SKIN],
    light: 1.3,
    outer: 5,
    painted: skin([line([-4, 6, 4, 12, 10, 10], 2.2, { strength: 0.5 })], 7),
  },
]
const finger = (points: readonly number[], thick = 6): Shape => ({
  points: limb(points, [thick, thick * 0.95, thick * 0.66]),
  colors: [SKIN],
  light: 1.34,
  outer: 4.4,
  painted: skin([], 4),
})
export const OPEN_HAND = handOf([
  finger([13, 2, 26, 8, 33, 18], 6),
  finger([-10, 18, -16, 34, -19, 48]),
  finger([-3, 22, -3, 40, -3, 55]),
  finger([6, 20, 11, 37, 15, 50]),
])
export const POINTING = handOf([
  finger([12, 2, 22, 8, 21, 18], 6),
  finger([5, 18, 8, 40, 9, 62], 6.6),
])
export const FIST: Glass = handOf([finger([10, 4, 19, 11, 14, 20], 6)])
/** His fingers, as they lie around the pole: that runs from left to right here. */
export const GRIP: Glass = [
  {
    points: soften([
      -25, -9, -14, -17, 8, -18, 23, -12, 27, 2, 22, 15, 8, 19, -12, 18, -25,
      10,
    ]),
    colors: [SKIN],
    light: 1.34,
    outer: 5,
    painted: skin(
      [-12, 1, 13].map((x) =>
        line([x - 1, -7, x + 2, 4, x, 17], 2.6, { strength: 0.9 }),
      ),
      8,
    ),
  },
  finger([-20, -12, -8, -17, 8, -15], 5.6),
]

/** What lies along the x axis, so that it can bend, from what hangs down from 0. */
const laid = (points: readonly number[]): number[] =>
  Array.from({ length: points.length / 2 }, (_, i) => [
    points[i * 2 + 1],
    -points[i * 2],
  ]).flat()

/** His mantle behind him, to the floor: the night, with a flock of stars that he knows by name. */
const capeOf = (side: 1 | -1): Glass => {
  const turned = (points: readonly number[]) =>
    laid(points.map((value, i) => (i % 2 ? value : value * side)))
  return [
    {
      points: soften(
        turned([
          -22, 0, 20, -2, 34, 60, 48, 150, 54, 236, 34, 246, 6, 238, -24, 248,
          -56, 240, -86, 246, -82, 180, -60, 84,
        ]),
      ),
      colors: ["#4636b4", "#3a2c9e"],
      light: 1.24,
      cut: alongLines(turned([-4, -8, -10, 90, -18, 180, -20, 262])),
      inner: 3.2,
      ...LEAD,
      painted: {
        deep: "#170c52",
        high: "#a796ff",
        round: 20,
        hatch: 0.08,
        strokes: [
          line(turned([12, 20, 24, 110, 32, 226]), 3.4, { strength: 0.6 }),
          line(turned([-22, 30, -44, 130, -56, 226]), 3.4, { strength: 0.6 }),
          // A sheep of stars.
          line(
            turned([
              -44, 142, -28, 128, -10, 136, -4, 154, -20, 168, -40, 162, -44,
              142,
            ]),
            2.2,
            {
              paint: "#c9bcff",
              width: [2],
            },
          ),
          ...[
            [-44, 142, 7],
            [-28, 128, 6],
            [-10, 136, 6],
            [-4, 154, 8],
            [-20, 168, 6],
            [-40, 162, 6],
            [18, 92, 7],
            [-20, 74, 6],
            [34, 176, 8],
            [-62, 200, 8],
            [10, 212, 6],
          ].map(([x, y, size]) => {
            const [a, b] = turned([x, y])
            return spot(starOf(a, b, size, size * 0.42, 5), "#ffe08a")
          }),
        ],
      },
    },
    {
      points: soften(
        turned([
          56, 232, 34, 240, 6, 232, -24, 242, -56, 234, -90, 240, -90, 262, -56,
          256, -24, 264, 6, 254, 34, 262, 58, 252,
        ]),
      ),
      colors: [BEARD],
      light: 1.3,
      outer: 5,
      painted: {
        deep: "#7a68c0",
        high: "#fffdf2",
        round: 8,
        strokes: [-70, -38, -8, 22, 44].map((x, i) => {
          const [a, b] = turned([x, 247 + (i % 2) * 3])
          return spot(round(a, b, 5, 2.8), "#2a1a5c")
        }),
      },
    },
  ]
}
export const nearCape = capeOf(1)
export const farCape = capeOf(-1)

/** His beard has grown for three hundred nights and as many years. It hangs to his belt. */
export const beard: Glass = [
  {
    points: soften(
      laid([
        -42, 0, -20, 8, 4, 12, 30, 8, 50, 2, 50, 30, 40, 62, 44, 94, 26, 122,
        28, 146, 8, 166, -4, 142, -16, 122, -14, 100, -30, 78, -32, 44, -44, 24,
      ]),
    ),
    colors: [BEARD, "#dfe2ff"],
    light: 1.38,
    cut: alongLines(laid([2, 0, -4, 60, 12, 106, 8, 172])),
    inner: 3,
    ...LEAD,
    painted: {
      deep: "#7a68c0",
      high: "#fffdf2",
      round: 14,
      depth: 0.6,
      strokes: [
        line(laid([-24, 18, -18, 54, -8, 88, -4, 122]), 3, { strength: 0.5 }),
        line(laid([22, 18, 22, 54, 26, 86, 16, 130]), 3, { strength: 0.5 }),
        line(laid([36, 16, 34, 44, 30, 62]), 2.4, { strength: 0.35 }),
      ],
    },
  },
]
/** His moustache lies over it, in two waves. */
export const moustache: Glass = ([-1, 1] as const).map((side) => ({
  points: limb(
    [side * 2, 0, side * 18, -2, side * 36, 8, side * 54, 2],
    [7, 10, 8, 2],
  ),
  colors: [BEARD],
  light: 1.45,
  outer: 4,
  painted: { deep: "#7a68c0", high: "#fffdf2", round: 6 },
}))

/** As wide as a yawn gets that is three hundred years old. It opens down from its 0, 0. */
export const mouth: Glass = [
  {
    points: soften([
      -24, 2, 0, -3, 26, 2, 31, 26, 20, 50, 0, 57, -20, 50, -29, 26,
    ]),
    colors: ["#4a1438"],
    light: 0.9,
    outer: 4.4,
    painted: {
      deep: NIGHT,
      high: "#a03a66",
      round: 14,
      strokes: [
        spot(
          soften([-17, 47, -10, 35, 2, 38, 13, 34, 20, 46, 2, 55]),
          "#e07a98",
        ),
        line([1, 40, 1, 52], 2.4, { strength: 0.6 }),
        spot([-9, 2, 4, 1, 3, 11, -8, 11], "#fff3d8"),
      ],
    },
  },
]

/** What he raises at every noise. */
export const brow: Glass = [
  {
    points: limb([-22, 4, -8, -4, 8, -3, 25, 5], [4, 8.5, 8, 2]),
    colors: [BEARD],
    light: 1.45,
    outer: 4.2,
    painted: {
      deep: "#7a68c0",
      high: "#fffdf2",
      round: 6,
      strokes: [
        line([-14, 4, -10, -6], 2, { strength: 0.5 }),
        line([2, 3, 6, -6], 2, { strength: 0.5 }),
      ],
    },
  },
]

/** His mantle: of velvet as blue as the night, with the stars that he has counted. */
const mantle = (
  points: readonly number[],
  stars: readonly (readonly [number, number, number])[],
  folds: readonly (readonly number[])[],
): Shape => ({
  points: soften(points),
  colors: [VELVET],
  light: 1.3,
  ...LEAD,
  painted: {
    deep: "#1e1262",
    high: "#b8a8ff",
    round: 18,
    hatch: 0.08,
    strokes: [
      ...folds.map((fold) => line(fold, 3.4, { strength: 0.6 })),
      ...stars.map(([x, y, size]) =>
        spot(starOf(x, y, size, size * 0.42, 5), "#ffe08a"),
      ),
    ],
  },
})
/** Fur, as kings have it, with the tail of a moth here and there. */
const ermine = (
  points: readonly number[],
  tails: readonly number[],
): Shape => ({
  points: soften(points),
  colors: [BEARD],
  light: 1.3,
  outer: 5,
  painted: {
    deep: "#7a68c0",
    high: "#fffdf2",
    round: 8,
    strokes: Array.from({ length: tails.length / 2 }, (_, i) =>
      spot(round(tails[i * 2], tails[i * 2 + 1], 2.8, 5), "#2a1a5c"),
    ),
  },
})

/** All of him above his belt. He bends down there. */
export const chest: Glass = [
  {
    points: soften([
      -40, 10, -44, -40, -34, -124, 0, -138, 34, -124, 44, -40, 40, 10, 0, 16,
    ]),
    colors: [GOWN],
    light: 1.25,
    ...LEAD,
    painted: flannel(
      [-64, -38, -12].map((y) => spot(round(17, y, 4.8), "#ffd878")),
      26,
    ),
  },
  mantle(
    [26, -134, 46, -116, 56, -70, 66, -14, 64, 18, 36, 24, 34, -30, 30, -90],
    [
      [47, -54, 6],
      [52, -8, 7],
    ],
    [],
  ),
  ermine([32, 14, 50, 15, 67, 9, 70, 25, 52, 33, 33, 31], [43, 24, 57, 22]),
  mantle(
    [
      -8, -142, -36, -130, -54, -98, -64, -50, -72, -12, -72, 18, -44, 26, -8,
      24, -4, -24, 2, -84,
    ],
    [
      [-46, -76, 6],
      [-24, -48, 8],
      [-54, -24, 7],
      [-20, 0, 5],
    ],
    [
      [-34, -116, -46, -60, -50, 14],
      [-14, -108, -20, -50, -22, 16],
    ],
  ),
  ermine(
    [-76, 9, -44, 17, -4, 14, -3, 32, -42, 36, -78, 27],
    [-62, 21, -42, 27, -21, 25],
  ),
]

/** A long face, which has been up all night, every night. */
export const head: Glass = [
  {
    points: soften([
      -38, -60, 0, -72, 38, -62, 46, -32, 66, -12, 64, 6, 46, 6, 36, 28, 0, 38,
      -34, 26, -46, -14,
    ]),
    colors: [SKIN],
    light: 1.32,
    ...LEAD,
    painted: {
      deep: SKIN_DEEP,
      high: GOWN_HIGH,
      round: 18,
      depth: 0.6,
      strokes: [
        // Bags under the mask, one for each hundred years.
        line([-26, -4, -11, 4, 5, -1], 3, { strength: 0.7 }),
        line([-23, 5, -10, 12, 4, 6], 2.8, { strength: 0.5 }),
        // His nose has a cold, from all the drafts that he hears.
        wash([60, -6, 64, 2], 10, 0.5, "#f08aa0"),
        line([54, 4, 61, 0, 62, -7], 2.8),
      ],
    },
  },
]

/** A mask against the light, with two eyes on it that sleep for him. */
const maskWith = (strokes: readonly Stroke[], more: Glass = []): Glass => [
  {
    points: soften([
      -48, -17, -16, -22, 5, -13, 24, -22, 54, -15, 52, 13, 31, 20, 8, 8, -17,
      20, -47, 12,
    ]),
    colors: [MASK],
    light: 1.15,
    outer: 5.5,
    painted: { deep: NIGHT, high: "#a894ff", round: 9, strokes },
  },
  ...more,
]
const lid = (x: number, bow: number): Stroke[] => [
  line([x - 15, -1, x, bow, x + 15, -1], 5.6, {
    paint: "#ffe08a",
    width: [3, 6, 3],
  }),
  ...[-10, 0, 10].map((aside) =>
    line(
      [x + aside, bow * 0.7, x + aside * 1.35, bow * 0.7 + Math.sign(bow) * 8],
      3,
      { paint: "#ffe08a", width: [3] },
    ),
  ),
]
const THREAD = "#ffe08a"
/** What is sewn onto it. It acts, as his own eyes can't. */
export const MASKS = {
  sleeps: maskWith([...lid(-19, 7), ...lid(29, 7)]),
  smiles: maskWith([...lid(-19, -7), ...lid(29, -7)]),
  /** Somebody is there! */
  starts: maskWith(
    [-19, 29].flatMap((x) => [
      line(ring(x, -1, 12, 11), 5, { paint: THREAD, width: [5] }),
      spot(round(x + 3, -1, 4.6), THREAD),
    ]),
  ),
  cross: maskWith([
    line([-36, -11, -18, -2, -4, 8], 7.4, { paint: "#ffc23a", width: [7] }),
    line([47, -11, 29, -2, 14, 8], 7.4, { paint: "#ffc23a", width: [7] }),
  ]),
  /** With all his might. */
  strains: maskWith(
    [-1, 1].flatMap((side) => [
      line([5 + side * 36, -11, 5 + side * 15, 0, 5 + side * 36, 10], 6.4, {
        paint: THREAD,
        width: [6],
      }),
    ]),
  ),
  /** It has slipped, and there is somebody under it. */
  slipped: maskWith(lid(-19, 7), [
    ...lampEye(
      {
        x: 30,
        y: -1,
        size: 14,
        color: "#ffc23a",
        high: "#fff8c0",
        inward: -1,
        dark: NIGHT,
      },
      "dazed",
    ),
  ]),
}

/** A nightcap as long as the night. */
export const cap: Glass = [
  {
    points: soften([
      -45, 8, -48, -18, -44, -46, -24, -70, 4, -74, 28, -56, 44, -24, 47, 6, 0,
      0,
    ]),
    colors: [CAP, "#9a84e0"],
    light: 1.25,
    cut: alongLines([-12, -84, -20, -40, -14, 12]),
    inner: 3.2,
    ...LEAD,
    painted: {
      deep: "#2c1470",
      high: "#efe2ff",
      round: 15,
      strokes: [
        line([2, -62, 20, -48, 32, -24], 6, { paint: "light" }),
        line([-38, -36, -34, -18, -34, 0], 3, { strength: 0.6 }),
      ],
    },
  },
]
/** And the rest of it, with the tassel at its end. */
export const tail: Glass = [
  {
    points: soften([
      0, -26, 30, -25, 76, -18, 124, -9, 150, -5, 150, 5, 120, 11, 72, 20, 28,
      26, 0, 25,
    ]),
    colors: ["#9a84e0", CAP],
    light: 1.25,
    cut: alongLines([46, 40, 52, 0, 44, -40], [98, 40, 104, 0, 96, -40]),
    inner: 3,
    ...LEAD,
    painted: {
      deep: "#2c1470",
      high: "#efe2ff",
      round: 11,
      strokes: [line([10, 12, 60, 9, 116, 3], 4, { paint: "light" })],
    },
  },
  {
    points: round(164, 0, 17),
    colors: ["#ffd878"],
    light: 1.45,
    outer: 5,
    painted: brass(
      [-8, 0, 8].map((y) => line([156, y * 0.6, 166, y, 177, y * 1.1], 2.2)),
      8,
    ),
  },
]
export const crown: Glass = [
  {
    points: [
      -42, 8, -50, -28, -27, -10, -16, -41, 2, -12, 21, -42, 29, -12, 51, -30,
      44, 8, 2, 14,
    ],
    colors: [BRASS],
    isSharp: true,
    light: 1.45,
    outer: 5.5,
    painted: brass([line([-38, 1, 2, 8, 41, 1], 3)], 9),
  },
  ...[-22, 2, 26].map((x) => ({
    points: round(x, -2, 5, 6),
    colors: ["#7ab8ff"],
    light: 1.6,
    outer: 2.6,
    painted: { deep: "#3a4ad0", high: "#f0fbff" },
  })),
]

/** An ear of brass. What it hears goes in at the wide end, and never comes out. */
const horn = (isDented: boolean): Glass => [
  {
    points: limb(
      isDented
        ? [0, 4, 4, -26, -7, -52, 0, -84]
        : [0, 4, 3, -26, 2, -54, 0, -84],
      [8, 9, 13, 24],
    ),
    colors: [BRASS],
    light: 1.25,
    ...LEAD,
    painted: brass([
      line([-3, 2, -2, -28, -8, -74], 3.4, { paint: "light" }),
      line([-11, -40, 0, -36, 12, -40], 3),
      line([-16, -62, 0, -57, 17, -62], 3),
      ...(isDented ? [line([8, -50, -2, -46, 9, -40], 3.4)] : []),
    ]),
  },
  {
    points: ring(0, -90, 50, 27).slice(0, 24),
    colors: ["#ffc860"],
    light: 1.35,
    ...LEAD,
    painted: brass([], 10),
  },
  {
    points: ring(0, -92, 37, 17).slice(0, 24),
    colors: ["#4a2050"],
    light: 0.8,
    outer: 4,
    painted: {
      deep: NIGHT,
      high: "#c05a6a",
      round: 9,
      strokes: [line(ring(0, -89, 20, 8), 2.6, { strength: 0.8 })],
    },
  },
]
export const WHOLE = horn(false)
export const DENTED = horn(true)
