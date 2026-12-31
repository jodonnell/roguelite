import { between, line, ring, spot, wash } from "../../glass/brush"
import { lampEye } from "../../glass/gaze"
import type { Glass, Shape } from "../../glass/paintPart"
import { box } from "../../things/shapes"

/** Honey leather, teal belts, and linen that wants out. */
const LEATHER = { deep: "#8a4048", high: "#ffeaa0", depth: 0.55 }
const TEAL = { deep: "#0e3a66", high: "#b8fff0" }
const LINEN = { deep: "#8a72b8", high: "#fffbe0" }
const BRASS = { deep: "#8a4a30", high: "#fff6b0" }
const VIOLET = { deep: "#28105c", high: "#d8b0ff" }

/** Half of it is over the gap, and half under, open by this turn. */
const FROM = 24
const TO = 134
const HALF = 50

const turned = (points: readonly number[], turn: number, side: 1 | -1) =>
  points.flatMap((value, i) => {
    if (i % 2) return []
    const [x, y] = [value - FROM, points[i + 1]]
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
    return [FROM + x * cos + y * sin, side * (y * cos - x * sin)]
  })

const shell = (turn: number, side: 1 | -1): Shape[] => {
  const at = (points: readonly number[]) => turned(points, turn, side)
  const belt = (x: number): Shape => ({
    points: at(box(x, -HALF - 3, 13, HALF + 2)),
    colors: ["#2f9f98"],
    isSharp: true,
    outer: 4,
    painted: { ...TEAL, round: 6 },
  })
  return [
    {
      points: at([
        FROM,
        -3,
        FROM,
        -30,
        FROM + 9,
        -HALF,
        78,
        -HALF - 3,
        TO - 10,
        -HALF,
        TO,
        -31,
        TO,
        -3,
        78,
        -2,
      ]),
      colors: ["#e0a044"],
      light: 1.1,
      outer: 6,
      painted: {
        ...LEATHER,
        round: 16,
        strokes: [
          wash(at([FROM + 8, -9, 78, -7, TO - 8, -9]), 9, 0.45),
          line(at([66, -34, 80, -36, 96, -33]), 2.6, { strength: 0.5 }),
        ],
      },
    },
    belt(42),
    belt(102),
    {
      points: at(ring(108.5, -22, 7).slice(0, 24)),
      colors: ["#f0c04a"],
      light: 1.2,
      outer: 3.5,
      painted: { ...BRASS, round: 5 },
    },
  ]
}

const stripes = (
  from: readonly number[],
  to: readonly number[],
  count: number,
  color: `#${string}`,
) =>
  between(from, to, count, (points) =>
    line(points, 6, { paint: color, width: [6], strength: 0.95 }),
  )

/** What hangs out of it, however hard one sits on it. */
const cuff = (far: number, y: number): Glass => [
  {
    points: [
      TO - 26,
      y - 9,
      TO,
      y - 10,
      far - 10,
      y - 14,
      far,
      y - 5,
      far - 3,
      y + 9,
      far - 14,
      y + 10,
      TO,
      y + 8,
      TO - 26,
      y + 8,
    ],
    colors: ["#f0e0c0"],
    light: 1.1,
    outer: 4,
    painted: {
      ...LINEN,
      round: 8,
      strokes: stripes(
        [TO + 2, y - 12, TO + 1, y + 10],
        [far - 12, y - 14, far - 10, y + 11],
        far > TO + 24 ? 3 : 2,
        "#8a5ad0",
      ),
    },
  },
]

/** Whoever is in there looks out of the gap. */
const eyes = (size: number, x: number): Glass => {
  const one = { size, color: "#ffd45a", high: "#fffbe0" }
  const look = size > 7 ? "wide" : "sly"
  return [
    ...lampEye({ ...one, x, y: -size * 0.95, inward: 1 }, look),
    ...lampEye({ ...one, x, y: size * 1.25, inward: 1 }, look),
  ]
}

const handle: Shape = {
  points: [
    -14, -9, 4, -12, 18, -21, 30, -21, 30, 21, 18, 21, 4, 12, -14, 9, -17, 0,
  ],
  colors: ["#2f9f98"],
  outer: 5,
  painted: { ...TEAL, round: 8 },
}
/** What it leaves for a hand. */
const hole: Shape = {
  points: [6, -3, 15, -11, 25, -12, 25, 12, 15, 11, 6, 3],
  colors: ["#1c0a34"],
  light: 0.5,
  outer: 3,
  painted: {},
}

/** `gap` is how far each half of it has come open. */
const suitcaseOf = (gap: number): Glass => [
  handle,
  hole,
  {
    points: [
      FROM + 6,
      -10,
      70,
      -12 - 60 * gap,
      TO - 8 - 20 * gap,
      -10 - 105 * gap,
      TO - 4 + 6 * gap,
      0,
      TO - 8 - 20 * gap,
      10 + 105 * gap,
      70,
      12 + 60 * gap,
      FROM + 6,
      10,
    ],
    colors: ["#2a1050"],
    light: 0.6,
    outer: 3,
    painted: {
      deep: "#100420",
      high: "#6a3aa8",
      strokes: [
        spot(ring(100, 0, 22, 8 + 30 * gap), "#ffb84a", {
          strength: 0.35,
          soft: 12,
        }),
      ],
    },
  },
  ...(gap > 0.3
    ? [...cuff(TO + 10, -26), ...cuff(TO + 4, 24)]
    : cuff(TO + 12, 1)),
  ...(gap > 0.05 && gap < 0.3 ? eyes(7, 82) : []),
  ...(gap >= 0.3 ? eyes(12, 78) : []),
  ...shell(gap, 1),
  ...shell(gap, -1),
]

const corner = (x: number, y: number): Shape => {
  const [across, down] = [x > 80 ? -1 : 1, y > 0 ? -1 : 1]
  return {
    points: [
      x,
      y + down * 27,
      x,
      y + down * 7,
      x + across * 7,
      y,
      x + across * 27,
      y,
      x + across * 13,
      y + down * 13,
    ],
    colors: ["#2f9f98"],
    isSharp: true,
    outer: 4,
    painted: { ...TEAL, round: 6 },
  }
}

/** One calm piece of leather, with a sticker from somewhere far away. */
const shut: Glass = [
  handle,
  hole,
  ...cuff(TO + 13, 14),
  {
    points: [
      FROM,
      -38,
      FROM + 10,
      -HALF,
      78,
      -HALF - 3,
      TO - 10,
      -HALF,
      TO,
      -38,
      TO + 2,
      0,
      TO,
      38,
      TO - 10,
      HALF,
      78,
      HALF + 3,
      FROM + 10,
      HALF,
      FROM,
      38,
      FROM - 2,
      0,
    ],
    colors: ["#e0a044"],
    light: 1.1,
    outer: 6,
    painted: {
      ...LEATHER,
      round: 22,
      strokes: [
        line([FROM, 0, 78, 2, TO, 0], 5, { width: [5] }),
        line([FROM + 14, -36, 78, -39, TO - 14, -36], 2, { strength: 0.5 }),
        line([FROM + 14, 36, 78, 39, TO - 14, 36], 2, { strength: 0.5 }),
      ],
    },
  },
  corner(FROM, -HALF),
  corner(FROM, HALF),
  corner(TO, -HALF),
  corner(TO, HALF),
  {
    points: ring(74, -21, 17).slice(0, 24),
    colors: ["#6a48c8"],
    light: 1.15,
    outer: 3.5,
    painted: {
      ...VIOLET,
      round: 9,
      strokes: [
        spot(ring(72, -21, 10), "#ffe490"),
        spot(ring(77, -24, 9), "#6a48c8"),
      ],
    },
  },
  ...[-14, 14].map((y): Shape => ({
    points: box(TO - 17, y - 7, 19, 14),
    colors: ["#f8d060"],
    light: 1.25,
    isSharp: true,
    outer: 3.5,
    painted: { ...BRASS, round: 5 },
  })),
]

/** Shut, about to go off, and gone off. */
export const suitcases = [shut, suitcaseOf(0.09), suitcaseOf(0.34)]
export const SUITCASE_LENGTH = 142

const sock: Glass = [
  {
    points: [
      -13, -36, 13, -36, 13, 2, 30, 12, 35, 24, 26, 33, 4, 33, -12, 20, -14, 0,
    ],
    colors: ["#38b0a4"],
    light: 1.15,
    outer: 5,
    painted: {
      ...TEAL,
      round: 12,
      strokes: stripes([-16, -22, 16, -22], [-16, 4, 16, 4], 3, "#fff2c4"),
    },
  },
]
const nightcap: Glass = [
  {
    points: [
      -32, 22, -24, -8, -4, -30, 22, -30, 38, -10, 30, -2, 18, -10, 24, 8, 32,
      22, 0, 28,
    ],
    colors: ["#7a4ad0"],
    light: 1.15,
    outer: 5,
    painted: {
      ...VIOLET,
      round: 14,
      strokes: [
        spot(ring(-2, 0, 7), "#ffe08a"),
        spot(ring(2, -2, 6), "#6a3ac0"),
        wash([-26, 18, 0, 22, 28, 18], 8, 0.8, "#fff2c4"),
      ],
    },
  },
  {
    points: ring(36, -4, 9).slice(0, 24),
    colors: ["#fff0c0"],
    light: 1.2,
    outer: 4,
    painted: { ...LINEN, round: 8 },
  },
]
const glove: Glass = [
  {
    points: [
      -11, 34, -14, 6, -30, -4, -28, -14, -16, -12, -13, -32, -5, -35, 0, -20,
      4, -37, 12, -36, 13, -20, 20, -30, 27, -25, 18, 4, 13, 34,
    ],
    colors: ["#f0b84a"],
    light: 1.15,
    outer: 5,
    painted: {
      ...BRASS,
      round: 10,
      strokes: [line([-12, 18, 0, 21, 14, 18], 4, { strength: 0.6 })],
    },
  },
]
const longJohns: Glass = [
  {
    points: [
      -24, -34, 24, -34, 27, 0, 34, 32, 14, 35, 1, 2, -12, 35, -33, 32, -27, 0,
    ],
    colors: ["#f4e4c4"],
    light: 1.12,
    outer: 5,
    painted: {
      ...LINEN,
      round: 11,
      strokes: [
        ...stripes([-34, 22, -10, 27], [-34, 22, -10, 27], 1, "#5ac0d0"),
        ...stripes([14, 27, 36, 22], [14, 27, 36, 22], 1, "#5ac0d0"),
        line([0, -30, 1, -14, 0, 0], 3, { strength: 0.5 }),
      ],
    },
  },
]
/** All that has been packed. */
export const clothes = [sock, longJohns, nightcap, glove] as const
