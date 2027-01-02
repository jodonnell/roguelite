import { along, line, round, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { NIGHT, NO_LEAD } from "./pieces"

/*
 * What a Fortywink is made of: a striped pillowcase with four ears that it uses as hands
 * and feet, a nightcap with a long tail, and a face that is mostly asleep.
 */

export const LINEN = "#ecd2a6"
export const LINEN_LIGHT = "#fff6d8"
const LINEN_DEEP = "#8a5a90"
const LID = "#e6c096"
export const CAP = "#3a62d8"
export const CAP_LIGHT = "#a0dcff"
const CAP_DEEP = "#20146a"
export const DOWN = "#fff0d0"
const TONGUE = "#e07a98"

const linen = { deep: LINEN_DEEP, high: LINEN_LIGHT }
const wool = { deep: CAP_DEEP, high: CAP_LIGHT }

/** The same glass, this far to the side and down. */
const moved = (glass: Glass, x: number, y: number): Glass => {
  const by = (points: readonly number[]) =>
    points.map((value, i) => value + (i % 2 ? y : x))
  return glass.map((shape) => ({
    ...shape,
    points: by(shape.points),
    painted: {
      ...shape.painted,
      strokes: shape.painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: by(stroke.points),
      })),
    },
  }))
}

/** The same points, turned about 0, 0. */
const turnedBy = (points: readonly number[], turn: number): number[] =>
  points.map((value, i) => {
    const other = points[i % 2 ? i - 1 : i + 1]
    return value * Math.cos(turn) + (i % 2 ? 1 : -1) * other * Math.sin(turn)
  })

/** One of the blue stripes of its ticking. They bend as it is stuffed. */
const stripe = (points: readonly number[], wide = 5) =>
  line(points, wide, {
    paint: CAP,
    width: [wide * 0.7, wide, wide * 0.7],
    strength: 0.85,
  })

/** Its case, plump. */
export const plump: Glass = [
  {
    points: [
      -44, -34, -24, -32, 0, -33, 24, -32, 44, -34, 44, -16, 42, 1, 44, 19, 44,
      34, 23, 34, 0, 36, -23, 34, -44, 34, -44, 19, -42, 1, -44, -16,
    ],
    colors: [LINEN],
    light: 0.98,
    outer: 5,
    painted: {
      ...linen,
      round: 26,
      strokes: [
        stripe([-35, -28, -39, 0, -35, 30]),
        stripe([-26, -30, -29, 0, -26, 32], 3),
        stripe([38, -28, 42, 0, 38, 30]),
        wash([-34, 27, 0, 31, 34, 27], 11, 0.4, LINEN_DEEP),
      ],
    },
  },
]

/** As full of air as it can be: its stripes bulge, and it strains at its seams. */
export const full: Glass = [
  {
    points: round(0, 0, 48, 41),
    colors: [LINEN],
    light: 1.04,
    outer: 5,
    painted: {
      ...linen,
      round: 34,
      strokes: [
        stripe([-27, -31, -43, 0, -27, 31]),
        stripe([-17, -36, -32, 0, -17, 36], 3),
        stripe([33, -28, 44, 0, 33, 28]),
        line([-35, -24, -24, -17], 2.4, { strength: 0.5 }),
        line([-35, 24, -24, 18], 2.4, { strength: 0.5 }),
        line([36, 22, 27, 17], 2.4, { strength: 0.5 }),
        wash([-26, 31, 0, 36, 26, 31], 12, 0.4, LINEN_DEEP),
      ],
    },
  },
]

/** All air is out of it: it hangs between its seams, and is full of creases. */
export const flat: Glass = [
  {
    points: [
      -46, -27, -30, -18, -12, -20, 4, -16, 22, -20, 40, -20, 50, -27, 51, -4,
      55, 14, 50, 32, 26, 34, 0, 33, -26, 35, -50, 32, -55, 12, -50, -6,
    ],
    colors: [LINEN],
    light: 0.88,
    outer: 5,
    painted: {
      ...linen,
      round: 12,
      strokes: [
        stripe([-38, -20, -34, 4, -42, 28]),
        stripe([-27, -16, -25, 6, -30, 30], 3),
        stripe([42, -18, 39, 6, 44, 28]),
        line([-46, -22, -32, -6, -20, -2], 2.8, { strength: 0.6 }),
        line([46, -22, 36, -8, 28, -6], 2.8, { strength: 0.6 }),
        line([-46, 27, -28, 22, -8, 26], 2.8, { strength: 0.6 }),
        line([46, 27, 30, 21, 14, 26], 2.8, { strength: 0.6 }),
        wash([-40, 26, 0, 29, 40, 26], 9, 0.5, LINEN_DEEP),
      ],
    },
  },
]

/** One of its ears, pointing this way from where it is sewn on. */
export const ear = (turn: number, color: string = LINEN): Glass => {
  const at = (points: readonly number[]) => turnedBy(points, turn)
  return [
    {
      points: at([
        -12, -21, 4, -19, 16, -11, 26, -8, 34, -2, 33, 4, 25, 8, 15, 11, 4, 19,
        -12, 21, -19, 0,
      ]),
      colors: [color],
      light: 0.98,
      outer: 4.5,
      painted: {
        ...linen,
        round: 11,
        strokes: [
          // It is tied with a blue thread.
          line(at([17, -12, 20, 0, 17, 12]), 4.4, {
            paint: CAP,
            width: [4.4],
            strength: 0.9,
          }),
          line(at([4, -3, 14, 0]), 2, { strength: 0.45 }),
        ],
      },
    },
  ]
}

const SIZE = 12
const lamp = (inward: 1 | -1, look: Look) =>
  lampEye(
    {
      x: 0,
      y: 0,
      size: SIZE,
      color: "#b8f04a",
      high: "#fbffd0",
      dark: NIGHT,
      inward,
    },
    look,
  )

/** A lid, with a thick line for where it shuts. */
const lid = (points: readonly number[], wide = 5): Glass => [
  {
    points: round(0, 0, SIZE * 1.1, SIZE),
    colors: [LID],
    light: 0.95,
    outer: 0,
    painted: {
      high: LINEN,
      deep: LINEN_DEEP,
      round: 8,
      strokes: [
        line(points, wide, {
          width: [wide * 0.5, wide, wide * 0.5],
          strength: 1,
        }),
      ],
    },
  },
]

/** `way` is 1 for the eye at the back, and -1 for the one ahead. */
export const eyeLooks = (way: 1 | -1) => ({
  shut: lid([-SIZE, 1, 0, SIZE * 0.66, SIZE, 1]),
  // Pressed together in a yawn, or for a fall.
  squeezed: lid([-9 * way, -8, 8 * way, 0, -9 * way, 8], 5.5),
  wide: lamp(way, "wide"),
  glares: lamp(way, "angry"),
  dazed: lamp(way, "dazed"),
  drowsy: lamp(way, "tired"),
})

const maw = (points: readonly number[], tongue: readonly number[]): Glass => [
  {
    points,
    colors: [NIGHT],
    light: 0.4,
    outer: 3,
    painted: { strokes: [spot(tongue, TONGUE)] },
  },
]

/** A line that is no more than burnt into it. */
const lips = (points: readonly number[], wide = 4): Glass => [
  {
    points: round(0, 0, 13, 8),
    colors: [LINEN],
    light: 0.98,
    outer: 0,
    painted: {
      ...linen,
      round: 3,
      relief: 0.2,
      strokes: [
        line(points, wide, {
          width: [wide * 0.6, wide, wide * 0.6],
          strength: 1,
        }),
      ],
    },
  },
]

/** Full of breath. */
const cheek: Glass = [
  {
    points: round(0, 0, 12, 11),
    colors: ["#f0b8a0"],
    light: 1.3,
    outer: 2.6,
    painted: { deep: "#b0648c", high: LINEN_LIGHT, round: 10 },
  },
]

export const mouths = {
  snores: maw(round(0, 0, 5.5, 4.5), round(0, 3, 3, 1.5)),
  grumbles: lips([-10, 3, -4, -2, 2, 2, 9, -3]),
  // As large as half of its face, once it is all open.
  yawns: maw(
    [-17, -13, 0, -19, 17, -13, 23, 3, 17, 19, 0, 24, -17, 19, -23, 3],
    [-13, 17, -7, 8, 0, 11, 7, 8, 13, 17, 0, 22],
  ),
  holds: [
    ...lips([-9, -3, -4, 3, 1, -3, 5, 3, 10, -2], 5),
    ...moved(cheek, -23, 1),
    ...moved(cheek, 24, 0),
  ],
  shouts: maw(
    [-13, -9, 0, -7, 14, -11, 15, 4, 7, 12, -7, 12, -14, 5],
    [-8, 9, 0, 4, 8, 9, 0, 11],
  ),
  pants: maw(
    [-12, -6, 0, -3, 12, -6, 11, 6, 0, 10, -11, 6],
    [-6, 8, 0, 2, 6, 8, 0, 9],
  ),
} as const

export const tongue: Glass = [
  {
    points: [-7, -5, 7, -5, 9, 8, 6, 19, 0, 22, -6, 19, -9, 8],
    colors: [TONGUE],
    light: 1.15,
    outer: 3.4,
    painted: {
      deep: "#7a2a70",
      high: "#ffd0d8",
      strokes: [line([0, -2, 1, 8, 0, 16], 2, { strength: 0.55 })],
    },
  },
]

/** Its rolled edge, that it has for brows. */
const brim: Glass = [
  {
    points: [
      -30, -5, -12, -8, 12, -8, 30, -5, 34, 2, 29, 8, 10, 6, -10, 6, -29, 8,
      -34, 2,
    ],
    colors: [LINEN_LIGHT],
    light: 1.25,
    outer: 4.5,
    painted: {
      ...linen,
      round: 7,
      strokes: along([-28, 1, 0, -1, 28, 1], 7, (x, y) =>
        line([x - 2, y - 4, x + 2, y + 4], 2, { strength: 0.35 }),
      ),
    },
  },
]

export const cap: Glass = [
  {
    points: [-27, 3, -24, -14, -11, -27, 6, -29, 20, -18, 26, 3],
    colors: [CAP],
    light: 1.15,
    outer: 5,
    painted: {
      ...wool,
      round: 13,
      strokes: [
        line([-15, 0, -14, -14, -4, -27], 5, {
          paint: CAP_LIGHT,
          width: [5],
          strength: 0.65,
        }),
        line([7, 0, 8, -14, 3, -28], 5, {
          paint: CAP_LIGHT,
          width: [5],
          strength: 0.65,
        }),
      ],
    },
  },
  ...moved(brim, 0, 2),
]

/** A piece of the tail of its cap, along the x axis from 0. */
export const sock = (long: number, from: number, to: number): Glass => [
  {
    points: [
      -from * 0.8,
      0,
      -from * 0.4,
      -from,
      long * 0.5,
      -(from + to) / 2,
      long,
      -to,
      long + to * 0.8,
      0,
      long,
      to,
      long * 0.5,
      (from + to) / 2,
      -from * 0.4,
      from,
    ],
    colors: [CAP],
    light: 1.12,
    outer: 4.5,
    painted: {
      ...wool,
      round: 8,
      strokes: [
        line([long * 0.55, -to - 3, long * 0.68, 0, long * 0.55, to + 3], 5, {
          paint: CAP_LIGHT,
          width: [5],
          strength: 0.65,
        }),
      ],
    },
  },
]

const pom: Glass = [
  {
    points: [
      12, 0, 9, 5, 8, 10, 2, 10, -4, 12, -8, 7, -12, 3, -10, -3, -9, -9, -3,
      -10, 3, -12, 7, -8, 11, -5,
    ],
    colors: [DOWN],
    light: 1.35,
    outer: 4.2,
    painted: { deep: "#a07aa0", high: "#fffbe4", round: 8 },
  },
]

/** The end of the tail, with a ball of down on it. */
export const tuft: Glass = [...sock(21, 11, 7), ...moved(pom, 27, 0)]

/** What the eye keeps of it as it goes round: thin at its end, so far from its middle. */
export const streak = (
  far: number,
  wide: number,
  from: number,
  long: number,
  color: string,
): Shape => {
  const at = (away: number, turn: number) => [
    Math.cos(turn) * away,
    Math.sin(turn) * away,
  ]
  const parts = Array.from({ length: 9 }, (_, i) => i / 8)
  return {
    points: [
      ...parts.flatMap((part) => at(far, from - part * long)),
      ...parts
        .toReversed()
        .slice(1)
        .flatMap((part) => at(far - wide * (1 - part), from - part * long)),
    ],
    colors: [color],
    light: 1.25,
    outer: NO_LEAD,
    painted: { round: 10 },
  }
}

/** A bit of what it is stuffed with. */
export const feather: Glass = [
  {
    points: [-12, 1, -5, -5, 5, -4, 13, 0, 5, 5, -5, 5],
    colors: [DOWN],
    light: 1.3,
    outer: 2.4,
    painted: {
      deep: "#a07aa0",
      high: "#fffbe4",
      round: 4,
      strokes: [line([-10, 0, 10, 0], 1.6, { strength: 0.5 })],
    },
  },
]
