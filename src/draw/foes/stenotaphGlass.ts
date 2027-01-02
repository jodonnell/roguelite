import {
  along,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"

/* All the glass that the Stenotaph is made of: see `stenotaph.ts` for how it moves. */

export const STONE = "#a9c6bd"
export const STONE_LIGHT = "#c2dbcd"
const STONE_DEEP = "#38406e"
const STONE_HIGH = "#f2fff2"
const MOSS = "#7fae4c"
export const BRASS = "#e2a53c"
const NIGHT = "#170d30"
const INKY = "#3d4fc4"
export const FEATHER = "#fff1d6"
const LEAD = { outer: 7 }
const stony = (strokes: readonly Stroke[] = [], round = 14) => ({
  deep: STONE_DEEP,
  high: STONE_HIGH,
  round,
  hatch: 0.12,
  strokes,
})

/** Four strokes and one across them: so he counts whatever is left to count. */
const tally = (x: number, y: number, size = 1): Stroke[] => [
  ...[0, 1, 2, 3].map((i) => {
    const at = x + i * 7 * size
    return line([at, y, at + 1, y + 20 * size], 3, { strength: 0.75 })
  }),
  line([x - 6 * size, y + 17 * size, x + 28 * size, y + 4 * size], 3, {
    strength: 0.75,
  }),
]

/** Glass that is made wider and higher, with all that is painted on it. */
/** The same glass somewhere else, with all that is painted on it. */
const moved = (glass: Glass, x: number, y: number): Glass => {
  const placed = (points: readonly number[]) =>
    points.map((value, i) => value + (i % 2 ? y : x))
  return glass.map((shape) => ({
    ...shape,
    points: placed(shape.points),
    painted: shape.painted && {
      ...shape.painted,
      strokes: shape.painted.strokes?.map((stroke) => ({
        ...stroke,
        points: placed(stroke.points),
      })),
    },
  }))
}

/** Wings such as old stones have beside a face. His have never been anywhere. */
const wingOf = (side: -1 | 1): Shape[] =>
  [3, 2, 1, 0].map((i) => ({
    points: limb(
      [
        side * 48, -176 + i * 12,
        side * 74, -181 + i * 14,
        side * (97 - i * 3), -170 + i * 16,
      ], // prettier-ignore
      [9, 9.5, 3],
    ),
    colors: [STONE_LIGHT],
    light: 1.25,
    outer: 3.6,
    painted: stony(
      [
        line(
          [
            side * 60, -177 + i * 13, side * 78, -178 + i * 14,
            side * (92 - i * 3), -170 + i * 16,
          ], // prettier-ignore
          2.4,
          { strength: 0.5 },
        ),
      ],
      6,
    ),
  }))

/** One great stone with shoulders, that somebody ordered and nobody claimed. */
export const slab: Glass = [
  {
    points: [
      -92, -66, -94, -96, -91, -140, -92, -166, -97, -180, -88, -190, -72, -193,
      -63, -208, -46, -229, -22, -240, 0, -243, 22, -240, 46, -229, 63, -208,
      72, -193, 88, -190, 97, -180, 92, -166, 91, -140, 94, -96, 92, -66, 0,
      -62,
    ],
    colors: [STONE],
    light: 1.16,
    ...LEAD,
    painted: stony(
      [
        line([-56, -208, -36, -226, -8, -233], 6, { paint: "light" }),
        line([-84, -176, -81, -140, -84, -84], 3.4, { strength: 0.45 }),
        line([84, -176, 81, -140, 84, -84], 3.4, { strength: 0.45 }),
        wash([-84, -76, 0, -72, 84, -76], 14, 0.4),
        // A frame was begun around the face, and lichen has gone on with it.
        line([-66, -150, -70, -178, -56, -206, -24, -226], 3, {
          strength: 0.5,
        }),
        line([72, -150, 76, -178, 62, -206, 30, -226], 3, { strength: 0.5 }),
        spot(round(-76, -112, 8, 6), "#8fb36a", { strength: 0.55, soft: 3 }),
        spot(round(-70, -98, 5, 4), "#8fb36a", { strength: 0.5, soft: 3 }),
        spot(round(78, -152, 6, 5), "#d8b45a", { strength: 0.5, soft: 3 }),
        line([66, -72, 72, -84, 68, -92, 76, -100], 2.4, { strength: 0.6 }),
      ],
      30,
    ),
  },
  ...wingOf(-1),
  ...wingOf(1),
]

/** The face moves in the stone: first the eyes, then this, and then all of him. */
export const HOOD_AT = [4, -180] as const
export const hood: Glass = moved(
  [
    // A hood was cut into him, for a face. What looks out of it now came by itself.
    {
      points: soften([
        -50, -144, -57, -176, -45, -207, -16, -224, 24, -224, 52, -207, 64,
        -176, 58, -144, 32, -150, 4, -154, -24, -150,
      ]),
      colors: [STONE_LIGHT],
      light: 1.3,
      outer: 5,
      painted: stony([], 7),
    },
    {
      points: soften([
        -42, -155, -46, -178, -35, -201, -12, -213, 20, -213, 42, -201, 53,
        -178, 49, -155, 28, -160, 4, -163, -20, -160,
      ]),
      colors: ["#2c2a78"],
      light: 0.75,
      outer: 4,
      painted: { deep: NIGHT, high: "#5a58c0", round: 12, depth: 0.8 },
    },
  ],
  -HOOD_AT[0],
  -HOOD_AT[1],
)

export const base: Glass = [
  // What he stands on, and where he counts
  {
    points: [
      -100, -64, -94, -74, 94, -74, 100, -64, 103, -34, 98, -25, 0, -23, -98,
      -25, -103, -34,
    ],
    colors: ["#7f9cc8"],
    light: 1.16,
    ...LEAD,
    painted: stony(
      [
        line([-88, -66, 0, -64, 88, -66], 4, { paint: "light" }),
        ...[-85, -47, -9, 29, 67].flatMap((x) => tally(x, -55, 0.95)),
      ],
      10,
    ),
  },
]

/** The plate where a name belongs, in a good frame. There has never been one. */
export const plate: Glass = [
  {
    points: [
      -52, -17, -43, -25, 43, -25, 52, -17, 52, 17, 43, 25, -43, 25, -52, 17,
    ],
    colors: [BRASS],
    light: 1.25,
    outer: 5,
    isSharp: true,
    painted: { deep: "#8a2f4c", high: "#fff0a0", round: 5 },
  },
  {
    points: [
      -44, -13, -38, -18, 38, -18, 44, -13, 44, 13, 38, 18, -38, 18, -44, 13,
    ],
    colors: ["#f2f4e0"],
    light: 1.35,
    outer: 3.4,
    isSharp: true,
    painted: {
      deep: "#9aa6c0",
      high: "#fffff0",
      round: 6,
      strokes: [
        line([-30, 7, 30, 7], 2, { width: [1.8], strength: 0.4 }),
        line([-30, -5, 30, -5], 2, { width: [1.8], strength: 0.4 }),
      ],
    },
  },
]

/** Nobody has weeded him for a long time. */
export const moss: Glass = [
  {
    points: [
      -52, 12, -56, 0, -46, -9, -34, -8, -24, -17, -10, -14, 2, -20, 14, -14,
      24, -15, 30, -5, 24, 3, 12, 0, 6, 9, -6, 3, -14, 12, -26, 7, -34, 19, -42,
      10,
    ],
    colors: [MOSS],
    light: 1.12,
    outer: 5,
    painted: {
      deep: "#2f5a52",
      high: "#dcf08a",
      round: 9,
      strokes: along([-46, 0, -20, -8, 20, -8], 8, (x, y) =>
        line([x, y, x + 2, y - 7], 2.4, { strength: 0.6 }),
      ),
    },
  },
]
/** And one flower came by itself. He hasn't noticed. */
export const daisy: Glass = [
  {
    points: limb([0, 0, 2, -8, 0, -15], [2.6, 2.4, 2]),
    colors: ["#8cc05a"],
    outer: 3,
    painted: {},
  },
  ...Array.from({ length: 7 }, (_, i): Shape => {
    const turn = (i / 7) * Math.PI * 2 + 0.2
    const [x, y] = [Math.cos(turn) * 9, Math.sin(turn) * 9 - 21]
    return {
      points: round(x, y, 6, 6),
      colors: ["#fff8ee"],
      light: 1.25,
      outer: 2.6,
      painted: {},
    }
  }),
  {
    points: round(0, -21, 5.4),
    colors: ["#ffc93a"],
    light: 1.5,
    outer: 2.6,
    painted: {},
  },
]

/** Ink has run in all the time, and shines out of him wherever he breaks. */
export const crackOf = (points: readonly number[]): Glass => [
  {
    points: limb(points, [2, 5.5, 4, 6, 1.5]),
    colors: ["#8fb4ff"],
    light: 1.7,
    outer: 3,
    isSharp: true,
    painted: { deep: "#6a78ff", high: "#f0f8ff", relief: 0.4 },
  },
]

export const foot: Glass = [
  {
    points: [-24, -14, 16, -14, 23, 4, 38, 14, 39, 26, -28, 26, -29, 8],
    colors: ["#8ba9ae"],
    ...LEAD,
    painted: stony(
      [
        wash([-18, 20, 30, 20], 6, 0.4),
        line([18, 24, 20, 17, 18, 12], 2.4, { strength: 0.6 }),
        line([28, 25, 30, 19, 28, 15], 2.4, { strength: 0.6 }),
      ],
      9,
    ),
  },
]

/**
 * He isn't stone all through: he is full of all the ink that he has never used. It is only
 * seen where he gets up out of his own foot, or comes apart.
 */
export const neck: Glass = [
  {
    points: [
      -74, -56, -70, -100, -74, -150, 0, -156, 74, -150, 70, -100, 74, -56, 0,
      -52,
    ],
    colors: ["#4a5be0"],
    light: 1.55,
    outer: 6,
    painted: {
      deep: "#2a1f98",
      high: "#c4d4ff",
      round: 22,
      strokes: [
        // All that he has ever heard is in there, line over line, and wants out.
        ...[-142, -128, -114, -100, -86, -72].flatMap((y, row) =>
          [-54, -34, -14, 6, 26, 46].map((x, i) => {
            const up = (i + row) % 3 === 0 ? 9 : 5
            const at = x + (row % 2) * 6
            return line(
              [at, y, at + 4, y - up, at + 8, y, at + 11, y - 4, at + 15, y],
              3,
              { paint: "light", strength: 0.95 },
            )
          }),
        ),
        wash([-66, -60, 0, -56, 66, -60], 16, 0.5),
        wash([-66, -146, 0, -150, 66, -146], 18, 0.6),
      ],
    },
  },
]

/** Black sleeves, as clerks wear them, over arms of stone. */
export const arm: Glass = [
  {
    points: limb([0, -4, 2, 20, 0, 48], [18, 15, 13]),
    colors: [STONE],
    ...LEAD,
    painted: stony([
      line([-9, 10, 0, 13, 10, 10], 2.4),
      wash([-10, 42, 10, 42], 10, 0.5),
    ]),
  },
]
export const ELBOW = 42
export const fore: Glass = [
  {
    points: limb([0, -4, 0, 20, 0, 42], [16, 17, 14]),
    colors: ["#5561b4"],
    light: 1.05,
    ...LEAD,
    painted: {
      deep: "#20185c",
      high: "#a8b8ff",
      round: 9,
      strokes: [
        line([-14, 6, 0, 9, 14, 6], 3),
        line([-14, 34, 0, 37, 14, 34], 3),
        line([-7, 13, -8, 27], 3.4, { paint: "light" }),
        line([4, 12, 7, 28], 2.2, { strength: 0.5 }),
      ],
    },
  },
]
export const WRIST = 38

const handy = (strokes: readonly Stroke[]) => ({
  colors: [STONE_LIGHT],
  light: 1.16,
  outer: 6,
  painted: stony(
    [
      ...strokes,
      spot(round(-8, 15, 4, 5), INKY as `#${string}`, { strength: 0.8 }),
    ],
    8,
  ),
})
/** They hang from the wrist, with the fingers down. */
export const hands = {
  /** Closed around a pen, or around nothing. */
  grip: [
    {
      points: [-14, -2, -18, 11, -14, 23, 0, 28, 14, 24, 19, 12, 15, -2, 0, -6],
      ...handy([
        line([-6, 26, -5, 16, -6, 10], 2.6),
        line([5, 26, 5, 16, 4, 10], 2.6),
      ]),
    },
  ],
  /** One finger says whom he means, or that it is now that he quotes. */
  point: [
    {
      points: limb([0, 10, 1, 28, 0, 44], [11, 10, 8]),
      ...handy([line([-7, 30, 8, 30], 2.2, { strength: 0.6 })]),
      outer: 5,
    },
    {
      points: [
        -15, -2, -19, 11, -14, 23, -2, 25, 12, 23, 18, 11, 14, -2, 0, -6,
      ],
      ...handy([line([-9, 22, -8, 14], 2.4), line([10, 20, 9, 13], 2.4)]),
    },
  ],
  /** All five of them, as wide as they go. */
  open: [
    ...(
      [
        [-15, 8, -31, 18],
        [-9, 16, -18, 40],
        [0, 18, 0, 46],
        [9, 16, 18, 39],
        [14, 8, 31, 15],
      ] as const
    ).map(([x1, y1, x2, y2]): Shape => ({
      points: limb([x1, y1, (x1 + x2) / 2, (y1 + y2) / 2, x2, y2], [7, 7, 5]),
      ...handy([]),
      outer: 5,
    })),
    {
      points: [-15, -2, -19, 10, -13, 22, 0, 26, 13, 22, 19, 10, 15, -2, 0, -6],
      ...handy([line([-9, 6, 0, 13, 10, 7], 2.4, { strength: 0.6 })]),
    },
  ],
} satisfies Readonly<Record<string, Glass>>

/**
 * The quill of a goose that must have been as large as he is. Its nib is at its left end,
 * and his hand at its 0. `plume` is the rest of it, and bends.
 */
export const quill: Glass = [
  {
    points: limb([-50, 0, -16, 0, 40, 0], [5, 7, 6]),
    colors: ["#ffe2b4"],
    light: 1.25,
    outer: 5.5,
    painted: {
      deep: "#c890b0",
      high: "#fffdf0",
      strokes: [line([-40, -2, 30, -2], 2.6, { paint: "light" })],
    },
  },
  {
    points: [-78, 1, -60, -9, -42, -9, -36, -4, -36, 5, -42, 9, -60, 9],
    colors: [BRASS],
    light: 1.35,
    outer: 5.5,
    painted: {
      deep: "#8a2f4c",
      high: "#fff0a0",
      round: 6,
      strokes: [
        line([-76, 1, -56, 0], 2.2, { width: [1.6] }),
        spot(round(-54, 0, 2.6), NIGHT as `#${string}`),
      ],
    },
  },
]
/** The barbs of a feather, from here to there along its shaft. */
const barbs = (from: number, to: number, wide: number) =>
  [-1, 1].flatMap((side) =>
    Array.from({ length: Math.floor((to - from) / 10) }, (_, i) => {
      const x = from + i * 10
      const far = wide * side
      return line([x, side * 2, x + 6, far * 0.5, x + 19, far], 2.2, {
        strength: i % 3 ? 0.3 : 0.55,
      })
    }),
  )
const downy = (strokes: readonly Stroke[]) => ({
  colors: [FEATHER, "#ffd898"],
  cut: (x: number, y: number) => (y > Math.sin(x / 40) * 2 ? 1 : 0),
  light: 1.24,
  inner: 3,
  outer: 6,
  painted: {
    deep: "#b070b0",
    high: "#fffdf0",
    round: 13,
    strokes,
  },
})
export const plume: Glass = [
  {
    points: soften([
      0, -4, 14, -20, 22, -14, 34, -31, 48, -23, 62, -38, 80, -30, 96, -40, 112,
      -26, 120, -4, 114, 14, 104, 32, 90, 29, 76, 39, 62, 30, 46, 34, 34, 21,
      20, 26, 12, 11, 0, 4,
    ]),
    ...downy([
      // Down at its root, as warm as the goose was.
      wash([6, 0, 22, 2, 36, 0], 34, 0.34, "#e88a6a"),
      wash([20, 26, 60, 32, 100, 26], 14, 0.4, "#c88ad0"),
      ...barbs(14, 104, 30),
      line([0, 0, 40, 1, 80, 0, 116, -2], 4, { paint: "light" }),
    ]),
  },
]
/** Its end comes after the rest of it, and has been in the ink too often. */
export const plumeTip: Glass = [
  {
    points: soften([
      0, -6, 14, -33, 30, -27, 44, -37, 64, -26, 82, -17, 104, 2, 84, 10, 74,
      26, 56, 22, 42, 36, 24, 28, 12, 32,
    ]),
    ...downy([
      ...barbs(6, 78, 28),
      wash([104, 0, 84, 0, 62, 0], 34, 0.55, INKY as `#${string}`),
      line([0, 0, 50, 0, 98, 1], 3.4, { paint: "light" }),
    ]),
  },
]

const written = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const x = from + i * 11
    const long = i % 5 === 4 ? 4 : 17
    return line([x, -20, x + 1.4, -4, x, long], 3.4, { strength: 0.8 })
  })
const paper = {
  colors: ["#fff1d6"],
  light: 1.3,
  outer: 5,
  isSharp: true,
}
/** What he has written, and it is never enough. */
export const sheet: Glass = [
  {
    points: [-28, -8, 0, -12, 28, -7, 30, 36, 20, 44, -2, 40, -29, 44],
    ...paper,
    painted: {
      deep: "#c8a890",
      high: "#fffdf0",
      round: 6,
      strokes: [0, 9, 18, 27].map((y, i) =>
        line([-19, y, -4, y - 2, i === 3 ? 6 : 19, y], 3.2, { strength: 0.8 }),
      ),
    },
  },
]
/** All of it, as he reads it out. It lies along its x axis, and hangs. */
export const scroll: Glass = [
  {
    points: [
      0, -30, 60, -28, 120, -31, 176, -29, 176, 29, 120, 27, 60, 31, 0, 29,
    ],
    ...paper,
    painted: {
      deep: "#c8a890",
      high: "#fffdf0",
      round: 8,
      strokes: [...written(18, 13), wash([166, -24, 166, 24], 14, 0.5)],
    },
  },
  {
    points: round(180, 0, 13, 35),
    colors: ["#f3d9a8"],
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#b08070",
      high: "#fff8dc",
      round: 9,
      strokes: [line([176, -28, 173, 0, 176, 28], 3)],
    },
  },
]
/** His pen has to be somewhere as he reads: behind the ear that he hasn't got. */
export const tucked: Glass = [
  {
    points: soften([
      0, 4, 20, -10, 34, -5, 52, -18, 72, -12, 92, -4, 74, 8, 54, 13, 38, 8, 20,
      11,
    ]),
    colors: [FEATHER],
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#b070b0",
      high: "#fffdf0",
      round: 8,
      strokes: [line([2, 2, 44, -2, 88, -4], 3)],
    },
  },
]

const eyesIn = (look: Look, isLit = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 25,
        y: 0,
        size: isLit ? 16 : 14.5,
        color: isLit ? "#ffd23a" : "#ffbf3a",
        high: isLit ? "#fffbe0" : "#fff6b8",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  )
export const eyes = {
  idle: eyesIn("calm"),
  tired: eyesIn("tired"),
  angry: eyesIn("angry"),
  sly: eyesIn("sly"),
  wide: eyesIn("wide", true),
  hot: eyesIn("angry", true),
  shut: eyesIn("shut"),
  hurt: eyesIn("shut"),
  dazed: eyesIn("dazed"),
}

/** Moss has come up over his eyes as well, and he can't do a thing without showing it. */
export const brow = (side: -1 | 1): Glass => [
  {
    points: [
      -21 * side, 3, -15 * side, -7, -4 * side, -10, 9 * side, -8, 22 * side,
      -3, 24 * side, 5, 12 * side, 4, 2 * side, 7, -9 * side, 5, -16 * side, 9,
    ], // prettier-ignore
    colors: [MOSS],
    light: 1.16,
    outer: 4.6,
    painted: {
      deep: "#2f5a52",
      high: "#dcf08a",
      round: 6,
      strokes: [-12, -3, 7, 16].map((x) =>
        line([x * side, 3, (x + 2) * side, -5], 2.2, { strength: 0.6 }),
      ),
    },
  },
]

/** Spectacles without glasses: what is behind them shines through. */
const RIM = 24
export const specs: Glass = [
  ...[-25, 25].map((x): Shape => {
    const outside = ring(x, 0, RIM, RIM, -1.4, -1.4 + Math.PI * 2 - 0.02)
    const inside = ring(x, 0, RIM - 5.5, RIM - 5.5, -1.42 + Math.PI * 2, -1.4)
    return {
      points: [...outside, ...inside],
      colors: [BRASS],
      isSharp: true,
      light: 1.3,
      outer: 3.4,
      painted: { deep: "#8a2f4c", high: "#fff0a0", round: 4 },
    }
  }),
  {
    points: limb([-5, -2, 0, -6, 5, -2], [3, 3, 3]),
    colors: [BRASS],
    light: 1.25,
    outer: 3.4,
    painted: {},
  },
]
/** They flash as they fall back onto his nose: that is his last word before he does it. */
export const glint: Glass = [-25, 25].map((x): Shape => {
  const points = Array.from({ length: 8 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2 - Math.PI / 2
    const far = i % 2 ? 5 : i % 4 ? 24 : 44
    return [x + 15 + Math.cos(turn) * far, -15 + Math.sin(turn) * far]
  }).flat()
  return {
    points,
    colors: ["#fffbe0"],
    isSharp: true,
    light: 2,
    outer: 0,
    painted: { deep: "#ffe89a", high: "#ffffff", relief: 0.2 },
  }
})

/** Cut into the stone, and by nobody who had ever seen one smile. */
const cut = (points: readonly number[], wide: number): Shape => ({
  points: limb(points, [wide * 0.4, wide, wide, wide * 0.4]),
  colors: [NIGHT],
  light: 0.5,
  outer: 0,
  painted: {},
})
const cave = (wide: number, high: number): Glass => [
  {
    points: round(0, 2, wide, high),
    colors: [NIGHT],
    light: 0.6,
    outer: 4,
    painted: {
      deep: "#0c0420",
      high: "#4a5be0",
      round: 7,
      strokes: [
        // What he says comes up from where the ink is.
        spot(round(0, high * 0.62, wide * 0.6, high * 0.34), "#6a7cff", {
          soft: 3,
        }),
      ],
    },
  },
]
export const mouths = {
  /** He is listening, or he is bored. It has always been hard to tell. */
  idle: [cut([-20, 2, -6, 0, 8, 1, 20, 4], 2.8)],
  grit: [
    cut([-23, 2, -8, -2, 8, -2, 23, 2], 3.4),
    cut([-8, -6, -8, 0, -8, 3, -8, 6], 2),
    cut([8, -6, 8, 0, 8, 3, 8, 6], 2),
  ],
  /** He has had to look up how it is done. */
  glad: [cut([-20, -4, -7, 4, 7, 4, 20, -4], 3)],
  round: cave(9, 10),
  wide: cave(25, 15),
} satisfies Readonly<Record<string, Glass>>

const streak = (points: readonly number[], wide: number): Shape => ({
  points: limb(points, [1, wide, wide * 0.8, wide]),
  colors: ["#e6fff4"],
  light: 1.5,
  outer: 0,
  isSharp: true,
  painted: { deep: "#8fb8c8", high: "#ffffff", relief: 0.3 },
})
/** What is seen of a stone that falls too fast to be seen: it points to where it was. */
export const streaks: Glass = [
  streak([-66, -150, -66, -90, -66, -40, -66, 0], 9),
  streak([-22, -210, -22, -120, -22, -50, -22, 0], 13),
  streak([26, -185, 26, -110, 26, -50, 26, 0], 11),
  streak([68, -140, 68, -80, 68, -40, 68, 0], 8),
]
/** The way that his pen has just gone. */
export const swipe: Glass = [
  {
    points: [
      ...Array.from({ length: 13 }, (_, i) => -2.1 + (i / 12) * 2.5).flatMap(
        (turn) => [Math.cos(turn) * 262, Math.sin(turn) * 262],
      ),
      ...Array.from({ length: 13 }, (_, i) => 0.4 - (i / 12) * 2.5).flatMap(
        (turn, i) => {
          const far = 262 - 46 * Math.sin(Math.min(1, (12 - i) / 9) * 1.5)
          return [Math.cos(turn) * far, Math.sin(turn) * far]
        },
      ),
    ],
    colors: ["#8fa2ff"],
    light: 1.6,
    outer: 0,
    isSharp: true,
    painted: { deep: "#4a5be0", high: "#f0f4ff", round: 20 },
  },
]
