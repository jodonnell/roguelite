import type { LETTERS } from "@/src/sim/foes/alphabite"
import { line, ring, round, smooth, type Stroke, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { lamps } from "./lamps"
import { NIGHT, NO_LEAD } from "./pieces"

/*
 * What an Alphabite is cut from. Each letter is two halves that are joined at its back, as a
 * book is: its teeth are where they meet.
 */

export const INK = "#4a66e0"
export const INK_HIGH = "#a6ccff"
export const INK_DEEP = "#1a1260"
export const PAPER = "#ffeec0"
const PAPER_DEEP = "#c08a58"
const THROAT = "#2c1054"
const TONGUE = "#c8589c"

type Letter = (typeof LETTERS)[number]
type Halves = Readonly<Record<Letter, Glass>>

/** Where the halves are joined, from the middle of its foot. */
export const HINGE = [-20, -30] as const
/** How far its throat is seen. The rest of its mouth is open, so that its outline says so. */
const THROAT_TO = 25

const fromHinge = (points: readonly number[]) =>
  points.map((value, i) => value - HINGE[i % 2])

/** One fat stroke of a pen, or half of it. It is told from the foot of the letter. */
const inked = (
  points: readonly number[],
  strokes: readonly Stroke[] = [],
): Shape => ({
  points: fromHinge(points),
  colors: [INK],
  isSharp: true,
  light: 1.36,
  outer: 5,
  painted: {
    deep: INK_DEEP,
    high: INK_HIGH,
    round: 11,
    depth: 0.5,
    hatch: 0.1,
    strokes: strokes.map((stroke) => ({
      ...stroke,
      points: fromHinge(stroke.points),
    })),
  },
})

/** Teeth of paper along a half, from here to there: they point up, or down. */
const teeth = (
  from: number,
  to: number,
  count: number,
  tall: number,
  way: 1 | -1,
): Glass =>
  Array.from({ length: count }, (_, i) => {
    const wide = (to - from) / count
    const x = from + wide * i
    const root = HINGE[1] - way * 4
    const points = [
      x,
      root,
      x + wide,
      root,
      x + wide * 0.62,
      // Those in front are the longest.
      HINGE[1] + way * tall * (0.7 + (0.3 * (i + 1)) / count),
    ]
    return {
      points: fromHinge(points),
      colors: [PAPER],
      isSharp: true,
      light: 1.7,
      outer: 2.4,
      painted: { deep: PAPER_DEEP, high: "#fffbe8", round: 5, depth: 0.5 },
    }
  })

const CUT = HINGE[1]
const quarter = Math.PI / 2

/** The upper halves, with the teeth that are seen when it has its mouth shut. */
export const UPPER: Halves = {
  a: [
    ...teeth(-5, 30, 3, 25, 1),
    inked(
      // Somebody has had a bite of it, right at the top.
      [
        -30,
        CUT,
        -21,
        -53,
        -16,
        -66,
        -12,
        -73,
        -7,
        -74,
        -5,
        -69,
        1,
        -68,
        4,
        -73,
        11,
        -74,
        16,
        -66,
        24,
        -45,
        30,
        CUT,
      ],
      [
        line([14, -64, 21, -46, 25, -35], 3.4, { paint: "light" }),
        wash([-24, CUT, 24, CUT], 7, 0.55),
      ],
    ),
  ],
  b: [
    ...teeth(-5, 30, 3, 25, 1),
    inked(
      [
        -30,
        CUT,
        -28,
        -60,
        -35,
        -66,
        -35,
        -74,
        -9,
        -74,
        -7,
        -69,
        -1,
        -69,
        1,
        -74,
        ...ring(8, -52, 21, 22, -quarter, quarter * 0.9),
        25,
        CUT,
      ],
      [
        line([14, -70, 24, -61, 25, -49], 3.4, { paint: "light" }),
        wash([-24, CUT, 24, CUT], 7, 0.55),
      ],
    ),
  ],
  i: [
    ...teeth(-9, 21, 2, 24, 1),
    inked(
      [-20, CUT, -20, -41, -30, -46, -30, -54, 19, -54, 20, CUT],
      [
        line([12, -50, 15, -36], 3, { paint: "light" }),
        wash([-16, CUT, 18, CUT], 7, 0.55),
      ],
    ),
  ],
}

/** The lower halves, whose teeth lie behind the others until it opens its mouth. */
export const LOWER: Halves = {
  a: [
    ...teeth(-7, 31, 3, 20, -1),
    inked(
      [-30, CUT, 30, CUT, 35, -11, 42, -7, 42, 0, 13, 0, 9, -9, -10, -9, -14, 0]
        // Its serifs are as wide as boots.
        .concat([-42, 0, -42, -7, -36, -11]),
      [
        wash([-28, -4, 0, -11, 30, -4], 8, 0.5),
        line([29, -25, 33, -13], 3, { paint: "light" }),
      ],
    ),
  ],
  b: [
    ...teeth(-7, 31, 3, 20, -1),
    inked(
      [
        -30,
        CUT,
        24,
        CUT,
        33,
        -25,
        37,
        -16,
        34,
        -7,
        24,
        0,
        -35,
        0,
        -35,
        -7,
        -29,
        -12,
      ],
      [
        wash([-28, -4, 0, -4, 28, -5], 8, 0.5),
        line([29, -24, 33, -16, 30, -8], 3, { paint: "light" }),
      ],
    ),
  ],
  i: [
    ...teeth(-5, 21, 2, 18, -1),
    inked(
      [-20, CUT, 20, CUT, 20, -12, 31, -7, 31, 0, -31, 0, -31, -7, -20, -12],
      [
        wash([-24, -4, 0, -5, 24, -4], 7, 0.5),
        line([15, -25, 16, -13], 3, { paint: "light" }),
      ],
    ),
  ],
}

/** Its throat: a dark fan that spreads between its halves. */
export const maw: Glass = [
  {
    points: [-5, 0, ...ring(0, 0, THROAT_TO, THROAT_TO, -0.75, 0.55)],
    colors: [THROAT],
    isSharp: true,
    light: 0.5,
    outer: 3.5,
    painted: {
      deep: NIGHT,
      high: "#7a3cae",
      round: 10,
      strokes: [0.42, 0.66].map((part) =>
        line(ring(0, 0, THROAT_TO * part, THROAT_TO * part, -0.6, 0.45), 2.4, {
          paint: "#6a34a8",
          strength: 0.6,
        }),
      ),
    },
  },
]

/** The light of the words that it has swallowed: it swells until it leaps. */
export const swallowed: Glass = [
  {
    points: [0, 0, ...ring(0, 0, 17, 17, -0.62, 0.42)],
    colors: ["#4a48d8"],
    light: 1.15,
    outer: NO_LEAD,
    painted: { deep: "#4a24a0", high: "#8ea8ff", round: 8 },
  },
]

/** The outline of a stroke of a pen that goes along here, this wide at each of its places. */
const penned = (spine: readonly number[], wide: readonly number[]) => {
  const way = smooth(spine)
  const last = way.length / 2 - 1
  const sides = Array.from({ length: last + 1 }, (_, i) => {
    const [from, to] = [Math.max(0, i - 1), Math.min(last, i + 1)]
    const x = way[to * 2] - way[from * 2]
    const y = way[to * 2 + 1] - way[from * 2 + 1]
    const far = Math.hypot(x, y) || 1
    const at = (i / last) * (wide.length - 1)
    const before = Math.min(wide.length - 2, Math.floor(at))
    const half =
      (wide[before] + (wide[before + 1] - wide[before]) * (at - before)) / 2
    return { x: way[i * 2], y: way[i * 2 + 1], a: -y / far, b: x / far, half }
  })
  const side = (by: number) =>
    sides.map(({ x, y, a, b, half }) => [x + a * half * by, y + b * half * by])
  return [...side(1), ...side(-1).toReversed()].flat()
}

const pen = { deep: INK_DEEP, high: INK_HIGH, round: 6, depth: 0.6 } as const

/** It lies in its mouth, and hangs out over its teeth. */
export const tongue: Glass = [
  {
    points: penned(
      [0, 0, 14, -2, 28, -6, 41, -6, 49, 3, 50, 15],
      [7, 9, 10, 11, 12, 5],
    ),
    colors: [TONGUE],
    isSharp: true,
    light: 1.2,
    outer: 3.4,
    painted: {
      deep: "#6a1c78",
      high: "#ffb0d8",
      round: 6,
      strokes: [line([6, -1, 28, -6, 42, -4, 47, 7], 1.7, { strength: 0.6 })],
    },
  },
]

/** The flourish that a good hand ends a letter with, up to where it begins to curl. */
export const flourish: Glass = [
  {
    points: penned([4, -1, -10, 3, -25, 0, -35, -11], [15, 14, 12, 10.5]),
    colors: [INK],
    isSharp: true,
    light: 1.3,
    outer: 4.6,
    painted: {
      ...pen,
      strokes: [line([-4, -3, -18, -2, -30, -8], 2.4, { paint: "light" })],
    },
  },
]
/** And from there on, as round as the head of a fiddle. */
export const curl: Glass = [
  {
    points: penned(
      [1, 3, -4, -10, -1, -25, 12, -33, 24, -26, 23, -14, 14, -13],
      [10.5, 10.5, 10, 9.5, 9, 9, 10],
    ),
    colors: [INK],
    isSharp: true,
    light: 1.3,
    outer: 4.6,
    painted: {
      ...pen,
      strokes: [line([-3, -14, 2, -25, 13, -31], 2.4, { paint: "light" })],
    },
  },
  {
    points: round(14, -14, 7.5),
    colors: [INK],
    light: 1.3,
    outer: 4,
    painted: pen,
  },
]

/** A foot, as flat as what letters stand on. It hangs from its 0, 0. */
export const foot: Glass = [
  {
    points: [-6, -7, 6, -7, 6, 4, 17, 6, 18, 14, -9, 14, -9, 7, -6, 4],
    colors: ["#2c2a90"],
    light: 1.2,
    outer: 4.2,
    painted: {
      deep: "#120a40",
      high: "#7c8cf0",
      round: 6,
      strokes: [line([8, 7, 15, 9], 2.4, { paint: "light" })],
    },
  },
]

/** The dot of an i. */
export const dot: Glass = [
  {
    points: round(0, 0, 18.5),
    colors: [INK],
    light: 1.3,
    outer: 5.5,
    painted: {
      deep: INK_DEEP,
      high: INK_HIGH,
      round: 10,
      hatch: 0.12,
      strokes: [line([7, -13, 14, -5], 3.2, { paint: "light" })],
    },
  },
]

/** A trail of its own ink, for the first steps of its leap: a brush that runs dry. */
export const smear: Glass = [
  [0, -24, 84, 14, 9],
  [4, -4, 124, 11, 17],
  [0, 16, 92, 9, 13],
].map(([x, y, long, wide, down]) => ({
  points: penned(
    [
      x,
      y,
      x - long * 0.3,
      y,
      x - long * 0.65,
      y + down * 0.4,
      x - long,
      y + down,
    ],
    [wide, wide * 1.3, wide * 0.8, 0.5],
  ),
  colors: [INK],
  isSharp: true,
  light: 1.35,
  outer: NO_LEAD,
  painted: {
    deep: INK,
    high: INK_HIGH,
    round: 5,
    strokes: [
      line(
        [x - 4, y - 2, x - long * 0.5, y, x - long * 0.8, y + down * 0.6],
        3,
        {
          paint: "light",
        },
      ),
    ],
  },
}))

const AMBER = { color: "#ffc83a", high: "#fffbd0" } as const
const eye = ([x, y, size]: readonly number[], look: Look): Glass =>
  lamps({ at: [[x, y]], size, dark: INK_DEEP, ...AMBER }, look)

/** How it can look. */
export const LOOKS = [
  "calm",
  "wide",
  "angry",
  "shut",
  "dazed",
] as const satisfies readonly Look[]
type Face = (typeof LOOKS)[number]

/** Letters have holes, and their eyes are in there: so a b has one in each half. */
const EYES = {
  a: [1 - HINGE[0], -50 - HINGE[1], 13],
  b: [6 - HINGE[0], -52 - HINGE[1], 13],
  "low b": [8 - HINGE[0], -14 - HINGE[1], 8.5],
  i: [2, 0, 12.5],
} as const
type Hole = keyof typeof EYES

/** The name of the eyes in a hole that look so. */
export const eyesIn = (hole: Hole, look: Face) => `${hole} ${look}`

export const eyes = (holes: readonly Hole[]) => {
  const all = holes.flatMap((hole) =>
    LOOKS.map((look) => [eyesIn(hole, look), eye(EYES[hole], look)] as const),
  )
  return Object.fromEntries([["idle", all[0][1]], ...all])
}
