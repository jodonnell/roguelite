import { DRAWERS, FLOORS, LOCKS, SHOULDERS } from "@/src/sim/foes/tallboyarBody"
import { lip } from "../furniture/lip"
import { line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { COAT, FUR, GOLD, tufts } from "./head"

/*
 * What the Tallboyar is made of below his head. The chests are painted half as large as
 * they are, and only their right half, as the other is the same.
 */

/** The middle of him, in pixels of the hall. */
export const MIDDLE = 960
export const HALF_SIZE = 2

const BRASS = { deep: "#8a4a24", high: "#fff2b0" }
const DRAWER_TALL = 116

/** How each family of drawers was painted, by whoever put it there. */
const PAINTS = [
  {
    wood: ["#b8683c", "#c27244", "#ac6038"],
    panel: "#d48a50",
    deep: "#5c2434",
  },
  {
    wood: ["#3f78a8", "#4984b4", "#386c9c"],
    panel: "#6aa4cc",
    deep: "#1c2c64",
  },
  {
    wood: ["#a8743c", "#b47e44", "#9c6a36"],
    panel: "#d8a858",
    deep: "#5a2c34",
  },
  {
    wood: ["#7c58a4", "#8864b0", "#704e98"],
    panel: "#a886cc",
    deep: "#2c1858",
  },
  {
    wood: ["#3c9080", "#46a08c", "#348274"],
    panel: "#70c0a8",
    deep: "#143c5c",
  },
] as const
const paintOf = (i: number) => PAINTS[(i * 3) % PAINTS.length]

/** What somebody painted on it: a flower, or a bird, or only a border. */
const ornament = (half: number, color: string) =>
  [-1, 1].flatMap((side) => [
    line(
      [
        side * (half - 26),
        92,
        side * (half - 34),
        66,
        side * (half - 24),
        40,
        side * (half - 40),
        24,
      ],
      3.4,
      { paint: color as `#${string}`, strength: 0.7 },
    ),
    ...[78, 56, 36].map((y, i) =>
      spot(
        ring(side * (half - 28 - (i % 2) * 12), y, 6.5, 4.5),
        color as `#${string}`,
        { strength: 0.75 },
      ),
    ),
  ])

/** The front of a drawer, hung from the middle of its upper edge. */
const frontOf = (i: number): Glass => {
  const { left, right } = DRAWERS[i]
  const half = (right - left) / 2
  const { wood, panel, deep } = paintOf(i)
  return [
    {
      points: box(-half + 2, 3, half * 2 - 4, DRAWER_TALL),
      colors: wood,
      isSharp: true,
      light: 0.72,
      outer: 6.5,
      cut: (x, y) => Math.floor((x + half) / 62) + (y > 62 ? 9 : 0),
      painted: { deep, high: "#ffe0b0", round: 12 },
    },
    {
      points: [
        -half + 24,
        18,
        half - 24,
        18,
        half - 16,
        28,
        half - 16,
        DRAWER_TALL - 24,
        half - 24,
        DRAWER_TALL - 14,
        -half + 24,
        DRAWER_TALL - 14,
        -half + 16,
        DRAWER_TALL - 24,
        -half + 16,
        28,
      ],
      colors: [panel],
      isSharp: true,
      light: 0.82,
      outer: 4,
      painted: {
        deep,
        high: "#fff0c8",
        round: 16,
        strokes: ornament(half, i % 2 ? "#ffe2a0" : deep),
      },
    },
  ]
}
/** Left and right are of the same width, so they share their glass. */
const made = new Map<string, Glass>()
export const fronts: readonly Glass[] = DRAWERS.map(({ left, right }, i) => {
  const key = `${right - left} ${PAINTS.indexOf(paintOf(i))} ${i % 2}`
  const known = made.get(key) ?? frontOf(i)
  made.set(key, known)
  return known
})

/** What is in a drawer, by its number: all that one sees of it is what hangs out. */
const LINEN = [
  ["#f4ead8", "#e4d4e8"],
  ["#8ad0e8", "#f4ead8"],
  ["#f0c8d8", "#c8b0f0"],
  ["#ffe0a0", "#a8dcc0"],
]
/** The box behind the front, as it comes out, with linen over its edge, and its ice. */
const insideOf = (half: number, kind: number): Glass => [
  {
    points: [-half + 18, -20, half - 18, -20, half, 5, -half, 5],
    colors: ["#33183c", "#3c1e46"],
    isSharp: true,
    light: 0.5,
    outer: 5,
    cut: (x) => Math.floor((x + half) / 70),
  },
  ...Array.from({ length: Math.floor((half * 2 - 60) / 52) }, (_, i): Shape => {
    const x = -half + 50 + i * 52
    return {
      points: ellipse(x, -8, 31, 10 + ((i * 7 + kind) % 3) * 3),
      colors: [LINEN[(i + kind) % 4][i % 2]],
      light: 0.86,
      outer: 3.4,
      painted: {
        deep: "#8a74b8",
        high: "#fffdf4",
        round: 7,
        strokes: [line([x - 20, -6, x, -14, x + 20, -6], 2, { strength: 0.4 })],
      },
    }
  }),
  lip(-half - 5, half + 5),
]
const insides = new Map<string, Glass>()
export const insideFor = (i: number): Glass => {
  const { left, right } = DRAWERS[i]
  const half = (right - left) / 2
  const key = `${half} ${i % 4}`
  const known = insides.get(key) ?? insideOf(half, i % 4)
  insides.set(key, known)
  return known
}

/** What hangs out over the front of some of them: a stocking, a tie, a sash. */
export const hanging: readonly Glass[] = [
  // A stocking, striped, that has lost its other one
  [
    {
      points: [
        -13, 0, 13, 0, 12, 46, 18, 62, 40, 66, 42, 80, 22, 86, -4, 82, -13, 62,
      ],
      colors: ["#f4ead8", "#6ac0b0"],
      light: 0.95,
      outer: 4.5,
      cut: (_, y) => Math.floor(y / 13),
      inner: 2.4,
      painted: { deep: "#7a68b0", high: "#fffdf0", round: 7 },
    },
  ],
  // A scarf
  [
    {
      points: [
        -15, 0, 15, 0, 18, 40, 12, 78, 17, 96, -14, 96, -11, 74, -17, 38,
      ],
      colors: ["#8a68d0", "#ffd060"],
      light: 0.95,
      outer: 4.5,
      cut: (_, y) => Math.floor(y / 22),
      painted: {
        deep: "#3c2070",
        high: "#fff0d0",
        round: 7,
        strokes: [-9, 0, 9].map((x) => line([x, 84, x * 1.1, 97], 2.6)),
      },
    },
  ],
  // The sleeve of a shirt
  [
    {
      points: [-16, 0, 17, 0, 24, 42, 32, 70, 8, 80, -4, 48],
      colors: ["#8ad0e8"],
      light: 0.95,
      outer: 4.5,
      painted: {
        deep: "#4860a8",
        high: "#f4ffff",
        round: 8,
        strokes: [line([0, 6, 8, 40, 18, 72], 2.4, { strength: 0.5 })],
      },
    },
    {
      points: [5, 68, 33, 60, 38, 76, 11, 85],
      colors: ["#f4ead8"],
      light: 1,
      outer: 4,
    },
  ],
]

/** A knob, which is an eye, its pupil, and both as he is about to do something. */
const knobOf = (color: string, deep: string, high: string): Glass => [
  {
    points: ellipse(0, 2, 23, 23),
    colors: ["#2c1438"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
  {
    points: ellipse(0, 0, 18),
    colors: [color],
    light: 1.25,
    outer: 4,
    painted: { deep, high, round: 8 },
  },
]
export const knob = knobOf(GOLD, "#c8702a", "#fffbd0")
export const redKnob = knobOf("#ff4a24", "#b01c20", "#ffc070")
export const knobPupil: Glass = [
  {
    points: ellipse(0, 0, 7, 9),
    colors: ["#1c0a24"],
    light: 0.5,
    outer: 0,
    painted: { strokes: [spot(ring(-2, -3.5, 2.4), "#ffffff")] },
  },
]
/** The little ledge over a knob, which frowns. */
export const knobBrow: Glass = [
  {
    points: [-22, 4, -18, -5, 18, -5, 22, 4],
    colors: ["#5c2c44"],
    isSharp: true,
    light: 0.7,
    outer: 3.4,
    painted: { high: "#d8908c", round: 4 },
  },
]
/** The keyhole between two knobs: a mouth that says "o". */
export const keyhole: Glass = [
  {
    points: ellipse(0, 2, 17, 21),
    colors: ["#e8a83c"],
    light: 0.95,
    outer: 3.6,
    painted: { ...BRASS, round: 5 },
  },
  {
    points: [-6, -3, -4, -9, 4, -9, 6, -3, 3, 2, 6, 14, -6, 14, -3, 2],
    colors: ["#1c0a24"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
]

const PLATE = { wide: LOCKS[0].width / 2, tall: LOCKS[0].height / 2 }
const HOLE = [
  -13, -12, -16, -24, -9, -35, 0, -38, 9, -35, 16, -24, 13, -12, 6, -5, 15, 32,
  -15, 32, -6, -5,
]
/** A lock as large as a door, with light in it. */
export const lock: Glass = [
  {
    points: [
      0,
      -PLATE.tall - 8,
      20,
      -PLATE.tall + 3,
      PLATE.wide,
      -PLATE.tall + 8,
      PLATE.wide - 4,
      0,
      PLATE.wide,
      PLATE.tall - 10,
      18,
      PLATE.tall - 2,
      0,
      PLATE.tall + 8,
      -18,
      PLATE.tall - 2,
      -PLATE.wide,
      PLATE.tall - 10,
      -PLATE.wide + 4,
      0,
      -PLATE.wide,
      -PLATE.tall + 8,
      -20,
      -PLATE.tall + 3,
    ],
    colors: ["#ffc23e", "#ffd25a", "#f0ac34", "#ffca4c"],
    light: 1.02,
    outer: 7,
    cut: (x, y) => (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0),
    painted: {
      ...BRASS,
      round: 15,
      strokes: [
        ...[-1, 1].flatMap((x) =>
          [-1, 1].map((y) => spot(ring(x * 33, y * 43, 5), "#8a4a24")),
        ),
        line(ring(0, -4, 31, 44), 3, { paint: "#a8602a", strength: 0.7 }),
      ],
    },
  },
  {
    points: HOLE.map((value) => value * 1.22),
    colors: ["#2a1438"],
    light: 0.5,
    outer: 4,
    painted: {},
  },
  {
    points: HOLE,
    colors: ["#9ffff0"],
    light: 1.75,
    outer: 0,
    painted: { deep: "#40d0d8", high: "#ffffff", round: 8 },
  },
]
/** Its lid of iron, which hangs from a hinge at its upper edge. */
export const lockLid: Glass = [
  {
    points: [-50, -2, 50, -2, 52, 62, 40, 112, 0, 134, -40, 112, -52, 62],
    colors: ["#566a94", "#5f74a0", "#4c5f88"],
    light: 0.72,
    outer: 7,
    cut: strips(0, 34),
    painted: {
      deep: "#1c2048",
      high: "#c8dcff",
      round: 14,
      strokes: [
        ...[18, 66, 104].flatMap((y) =>
          [-34, 34].map((x) =>
            spot(ring(y > 100 ? x * 0.6 : x, y, 4.5), "#aac0ec"),
          ),
        ),
        line([-40, 42, 0, 48, 40, 42], 3, { strength: 0.5 }),
        line([-38, 86, 0, 94, 38, 86], 3, { strength: 0.5 }),
      ],
    },
  },
  {
    points: box(-56, -10, 112, 18),
    colors: ["#8a9cc8"],
    isSharp: true,
    light: 0.9,
    outer: 4,
    cut: strips(0, 22),
  },
]
/** Cracks in a lock, as it has taken some. */
export const cracks: readonly Glass[] = [
  [[-4, -44, 8, -18, -10, 2]],
  [
    [-4, -44, 8, -18, -10, 2, 6, 24, -8, 48],
    [8, -18, 30, -24, 42, -14],
    [-10, 2, -30, 8, -42, 26],
  ],
].map((all) =>
  all.map((points) => ({
    points: limb(points, [1.5, 4, 4, 3, 1]),
    colors: ["#1c0a24"],
    isSharp: true,
    light: 0.4,
    outer: 0,
    painted: {},
  })),
)
/** What is left of one. */
export const broken: Glass = [
  {
    points: [
      -44, -50, -20, -60, -4, -40, -14, -14, 4, 4, -10, 30, 2, 58, -24, 60, -44,
      48, -40, 0,
    ],
    colors: ["#a87434", "#b8823c"],
    isSharp: true,
    light: 0.7,
    outer: 6,
    cut: strips(0.4, 30),
    painted: { ...BRASS, round: 8 },
  },
  {
    points: [18, -56, 44, -46, 40, 2, 46, 46, 24, 56, 14, 30, 26, 2, 10, -18],
    colors: ["#a87434"],
    isSharp: true,
    light: 0.62,
    outer: 6,
    painted: { ...BRASS, round: 8 },
  },
]

/** The one on top of it came a hundred years later, and is of another wood. */
const WALNUT = ["#74482e", "#643c2a", "#845434"]
const TIMBER = ["#4a2c58", "#54345f", "#422650", "#4e3060"]
const POST = ["#7a4660", "#86506a"]

/** A turned post from one height to another. */
const post = (x: number, from: number, to: number, wide: number): Shape[] => {
  const count = Math.round((to - from) / 70)
  const high = (to - from) / count
  return Array.from({ length: count }, (_, i): Shape => {
    const y = from + i * high
    return {
      points: limb(
        [
          x,
          y + 4,
          x,
          y + high * 0.22,
          x,
          y + high * 0.5,
          x,
          y + high * 0.8,
          x,
          y + high - 3,
        ],
        [wide * 0.62, wide, wide * 0.6, wide * 1.05, wide * 0.55],
      ),
      colors: POST,
      light: 0.66,
      outer: 4.5,
      cut: strips(0, wide),
      painted: {
        deep: "#2c1440",
        high: "#f0b898",
        round: 7,
        strokes: [
          line(
            [x - wide * 0.5, y + high * 0.5, x + wide * 0.5, y + high * 0.5],
            2.4,
          ),
        ],
      },
    }
  })
}

/** Where drawers of this storey are, in the glass of its right half. */
const holesIn = (storey: number): Shape[] =>
  DRAWERS.filter((one) => one.storey === storey && one.right > MIDDLE).map(
    ({ left, right, y }) => {
      const at = [left, right].map((x) => (x - MIDDLE) / 2)
      const top = (y - FLOORS[storey]) / 2
      return {
        points: box(
          at[0] - 5,
          top - 9,
          at[1] - at[0] + 10,
          DRAWER_TALL / 2 + 15,
        ),
        colors: ["#24102f"],
        isSharp: true,
        light: 0.45,
        outer: 4,
        painted: { round: 6 },
      }
    },
  )

/** The right half of a chest, from the middle of its floor. */
const chest = (storey: 0 | 1, half: number): Glass => {
  const high = (FLOORS[storey] - FLOORS[storey + 1]) / 2
  return [
    {
      points: box(0, -high, half, high),
      colors: storey === 0 ? TIMBER : WALNUT,
      isSharp: true,
      light: 0.5,
      outer: 6,
      cut: strips(0, 52),
      painted: {
        deep: storey === 0 ? "#1a0c30" : "#200e1c",
        high: storey === 0 ? "#a880b0" : "#dca070",
        round: 30,
        strokes: [
          ...Array.from({ length: 12 }, (_, i) => {
            const x = 20 + i * 34
            return line(
              [
                x,
                -high + 20,
                x + 5,
                -high * 0.6,
                x - 4,
                -high * 0.3,
                x + 3,
                -12,
              ],
              2,
              {
                paint: "#2c1440",
                strength: 0.5,
              },
            )
          }),
          wash([0, -high + 12, half, -high + 12], 30, 0.6),
        ],
      },
    },
    // Inlaid diamonds up the middle of him, like the buttons of a coat
    ...Array.from({ length: 4 }, (_, i): Shape => {
      const y = -high + 62 + i * 100
      return {
        points: [0, y - 34, 25, y, 0, y + 34],
        colors: [["#3c9080", "#c88a3c"][(i + storey) % 2]],
        isSharp: true,
        light: 0.74,
        outer: 3.6,
        painted: { deep: "#1c2048", high: "#ffe8b0", round: 9 },
      }
    }),
    ...holesIn(storey),
    ...post(half - 11, -high + 12, -14, 11),
  ]
}
/** So far each of them goes to each side of his middle, in pixels of the hall. */
const CHEST_HALVES = [812, 640] as const
export const chests: readonly [Glass, Glass] = [
  chest(0, CHEST_HALVES[0] / 2),
  chest(1, CHEST_HALVES[1] / 2),
]

/** The right half of his coat, from the top of the chests to his chin. */
export const coat: Glass = (() => {
  const high = (FLOORS[2] - SHOULDERS) / 2
  return [
    {
      points: [
        0,
        0,
        300,
        0,
        322,
        -40,
        326,
        -96,
        300,
        -high - 20,
        0,
        -high - 20,
      ],
      colors: COAT,
      light: 0.66,
      outer: 6,
      cut: strips(0.16, 62),
      painted: {
        deep: "#0c3050",
        high: "#a0f0c8",
        round: 26,
        strokes: [
          ...[60, 130, 200, 262].map((x) =>
            line([x, -high, x + 14, -80, x + 4, -6], 4, {
              paint: "#0c3c50",
              strength: 0.55,
            }),
          ),
          // Keys, embroidered in gold
          ...[
            [236, -46],
            [282, -96],
            [206, -116],
          ].flatMap(([x, y]) => [
            spot(ring(x, y, 9), GOLD),
            spot(ring(x, y, 4), "#1a7c68"),
            spot(box(x - 2.2, y + 8, 4.4, 24), GOLD),
            spot(box(x, y + 20, 9, 4), GOLD),
            spot(box(x, y + 27, 7, 4), GOLD),
          ]),
        ],
      },
    },
    ...holesIn(2).slice(0, 1),
    // The fur down its front
    ...tufts([38, -2, 44, -60, 36, -high], 7, 22, 2.6),
    {
      points: limb([22, 0, 26, -70, 20, -high - 10], [17, 20, 17]),
      colors: FUR,
      light: 0.76,
      outer: 4.5,
      cut: strips(1.57, 34),
      painted: { deep: "#241038", high: "#c49ae0", round: 10, hatch: 0.3 },
    },
  ]
})()

/** An epaulette: a chest of one drawer on his shoulder, with a fringe of gold. */
export const shoulder: Glass = [
  {
    points: [-160, 0, 160, 0, 160, 150, -160, 150],
    colors: COAT,
    isSharp: true,
    light: 0.6,
    outer: 6,
    cut: strips(0, 64),
    painted: { deep: "#0c3050", high: "#90e8c0", round: 16 },
  },
  ...Array.from({ length: 11 }, (_, i): Shape => ({
    points: limb([-145 + i * 29, 128, -145 + i * 29, 162], [8, 11]),
    colors: ["#ffc83e", "#f0b038"].slice(i % 2, (i % 2) + 1),
    light: 0.95,
    outer: 3.4,
    painted: { ...BRASS, round: 4 },
  })),
]

/** A stretch of a beam of the roof, which he stands between. It holds, as its ice says. */
export const BEAM_WIDE = 300
export const beam: Glass = [
  {
    points: box(0, 4, BEAM_WIDE, 40),
    colors: ["#8a5c50", "#96665a", "#7e5248"],
    isSharp: true,
    light: 0.66,
    outer: 6,
    cut: strips(0, 150),
    painted: {
      deep: "#341a40",
      high: "#ffc8a0",
      round: 9,
      strokes: [
        line([8, 20, 100, 16, 190, 23, 292, 18], 2.4, { strength: 0.5 }),
        line([12, 32, 120, 30, 220, 35, 290, 31], 2, { strength: 0.4 }),
        spot(ring(74, 26, 7, 4), "#4c2840"),
      ],
    },
  },
  // Carved teeth under it
  ...Array.from({ length: 6 }, (_, i): Shape => ({
    points: [4 + i * 50, 44, 46 + i * 50, 44, 38 + i * 50, 60, 12 + i * 50, 60],
    colors: ["#c88a4a"],
    isSharp: true,
    light: 0.7,
    outer: 4,
    painted: { deep: "#6a3440", high: "#ffe0a8", round: 5 },
  })),
  lip(0, BEAM_WIDE),
]

/** His sleeve, which is far too long. It lies along x, from its cuff on. */
const SLEEVE_LONG = 1800
export const SLEEVE_TALL = 72
const sleeveOf = (
  colors: readonly string[],
  deep: string,
  high: string,
  thread: `#${string}`,
): Glass => [
  {
    points: [
      ...Array.from({ length: 19 }, (_, i) => [
        i * 50,
        i % 2 ? -17 : -15,
      ]).flat(),
      ...Array.from({ length: 19 }, (_, i) => [
        900 - i * 50,
        i % 2 ? 21 : 17,
      ]).flat(),
    ],
    colors,
    light: 0.9,
    outer: 4,
    cut: strips(0.3, 50),
    inner: 2,
    painted: {
      deep,
      high,
      round: 9,
      strokes: Array.from({ length: 35 }, (_, i) => {
        const x = 16 + i * 25
        return line([x, -13, x + 7, 0, x + 1, 15], 2.2, {
          paint: i % 4 ? thread : GOLD,
          strength: 0.7,
        })
      }),
    },
  },
]
export const sleeve = sleeveOf(COAT, "#0c3050", "#b0ffd8", "#0c4c58")
/** The sleeve that is a bridge is all of the fur of its cuff, so nobody takes one for the other. */
export const furSleeve = sleeveOf(FUR, "#2a1050", "#e8c8ff", "#3c1c68")
/** The same, where it is stretched: one can walk on it. */
export const sleeveLip: Glass = [lip(0, SLEEVE_LONG, 0)]
/** The cuff at its end, of fur, with nobody's hand in it. Its opening is at the left. */
export const cuff: Glass = [
  ...tufts([44, -46, 50, 0, 44, 46], 7, 24, -1.5),
  {
    points: [
      -38, -50, 30, -50, 48, -30, 50, 30, 30, 50, -38, 50, -50, 26, -50, -26,
    ],
    colors: FUR,
    light: 0.9,
    outer: 6,
    cut: strips(0, 26),
    painted: {
      deep: "#241038",
      high: "#d0a8ec",
      round: 13,
      hatch: 0.3,
      strokes: [-24, 0, 24].map((y) =>
        line([-28, y, 4, y + 4, 36, y], 2.4, {
          paint: "#c8a0e0",
          strength: 0.5,
        }),
      ),
    },
  },
  {
    points: ellipse(-41, 0, 17, 41),
    colors: ["#1c0a24"],
    light: 0.5,
    outer: 5,
    painted: {},
  },
]
