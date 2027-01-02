import {
  between,
  line,
  type Painted,
  ring,
  spot,
  wash,
} from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { ellipse, limb } from "../../glass/shapes"
import { disc, eyes, NIGHT } from "../pieces"

/*
 * What Huffkin is cut from: old oak, four folds of plum leather, brass and wool.
 * `huffkin.ts` puts it together, and `acts.ts` has it move.
 */

export const PLUM = "#a34ab4"
const PLUM_DARK = "#9a46b4"
export const PINK = "#ff9ed0"
export const OAK = "#d98a3a"
export const BRASS = "#ffc640"
const TIN = "#a8cbe6"
const IRON = "#6a84c6"
export const TEAL = "#2fa8a8"
export const CREAM = "#fff0c4"
const LEAD = { outer: 5.5, inner: 2.6 }

const ofLeather: Painted = { deep: "#33106a", high: "#ff9ed0" }
const ofOak: Painted = { deep: "#5c2050", high: "#ffe6a0", round: 9, grain: 0 }
const ofBrass: Painted = { deep: "#a8452e", high: "#fff6c0", round: 8 }
const ofIron: Painted = { deep: "#2c2470", high: "#dff0ff", round: 10 }
const ofWool: Painted = { deep: "#a06a9a", high: "#fffbe4", round: 10 }

/** One fold of his leather, with its middle at 0, 0. It is worn where it comes out. */
export const fold = (hasPatch = false): Glass => [
  {
    points: [
      -78, 15, -99, 5, -104, -1, -98, -7, -79, -16, 79, -16, 98, -7, 104, -1,
      99, 5, 78, 15,
    ],
    colors: [PLUM, PLUM_DARK],
    cut: (_, y) => (y < 0 ? 0 : 1),
    outer: 6,
    inner: 2.4,
    painted: {
      ...ofLeather,
      round: 12,
      relief: 0.7,
      strokes: [
        wash([-90, -7, 0, -7, 92, -8], 7, 0.7, "#ffb8dc"),
        wash([-84, 14, 0, 15, 84, 14], 6, 0.5, "#24084e"),
        ...between(
          [-84, -9, -88, 0, -80, 11],
          [-38, -11, -41, 0, -36, 12],
          3,
          (points) => line(points, 2.4, { strength: 0.5 }),
        ),
        line([84, -10, 89, 0, 82, 10], 2.4, { strength: 0.5 }),
      ],
    },
  },
  // It burst there once, and she has mended it, badly.
  ...(hasPatch
    ? [
        {
          points: [-72, -12, -45, -15, -41, 9, -68, 13],
          isSharp: true,
          colors: ["#e8884e"],
          outer: 3.5,
          painted: {
            deep: "#8a2c5c",
            high: "#ffd89a",
            round: 7,
            strokes: [
              [-76, -6, -66, -7],
              [-75, 5, -65, 4],
              [-48, -7, -38, -8],
              [-46, 3, -36, 2],
            ].map((points) => line(points, 3, { paint: "#fff0c4" })),
          },
        } as const,
      ]
    : []),
]

/** It is dark in him, as seen between two folds. */
export const lining: Glass = [
  {
    points: [-78, 42, -78, -42, 78, -42, 78, 42],
    colors: ["#4a1c78"],
    light: 0.6,
    outer: 4,
    painted: { deep: "#24084e", high: "#a34ab4", round: 24 },
  },
]

/** A board of old oak, with a brass stud wherever the leather is nailed to it. */
export const board: Glass = [
  {
    points: [-92, -12, 0, -9, 92, -12, 106, 0, 92, 14, 0, 18, -92, 14, -106, 0],
    colors: [OAK],
    cut: (x) => (x < 30 ? 0 : 1),
    ...LEAD,
    painted: {
      ...ofOak,
      strokes: [
        line([-96, -2, -50, 1, -10, -2, 26, 1], 2.4, { strength: 0.6 }),
        line([-84, 8, -40, 10, 10, 11], 2, { strength: 0.5 }),
        line([38, -3, 66, 0, 98, -3], 2.4, { strength: 0.6 }),
        line([44, 9, 70, 9, 90, 7], 2, { strength: 0.5 }),
        ...[-72, -24, 72].map((x) => spot(ring(x, 3, 6), "ink")),
        ...[-72, -24, 72].map((x) => spot(ring(x + 0.5, 2, 4), "#ffdf7a")),
      ],
    },
  },
]

/** What presses the wind out of him. He thinks of it as a hat. */
export const weight: Glass = [
  {
    points: [-12, -22, -16, -33, 0, -41, 16, -33, 12, -22, 6, -28, -6, -28],
    colors: [BRASS],
    outer: 4,
    painted: { ...ofBrass, round: 5 },
  },
  {
    points: [-46, 4, -30, -26, 30, -26, 46, 4],
    isSharp: true,
    colors: [IRON],
    ...LEAD,
    painted: {
      ...ofIron,
      hatch: 0.1,
      strokes: [
        line([-36, -3, 0, 0, 36, -3], 2.4, { strength: 0.6 }),
        wash([-22, -20, 0, -19, 24, -20], 4, 0.6, "light"),
      ],
    },
  },
]

export const boot: Glass = [
  {
    points: [-15, -30, 13, -30, 15, -12, 32, -8, 34, 2, 0, 4, -17, 2, -17, -14],
    colors: [TEAL],
    ...LEAD,
    painted: {
      deep: "#123a70",
      high: "#a8f4d8",
      round: 11,
      strokes: [
        line([-15, -14, 0, -10, 13, -13], 2.6, { strength: 0.7 }),
        wash([-12, -26, 0, -25, 10, -26], 4, 0.5, "light"),
      ],
    },
  },
]

/** From the shoulder to the elbow. */
export const sleeve: Glass = [
  {
    points: limb([0, -6, 0, 8, 0, 21, 0, 33], [9, 13, 12, 10]),
    colors: [PLUM],
    ...LEAD,
    painted: {
      ...ofLeather,
      round: 9,
      strokes: [line([-9, 14, 0, 18, 9, 14], 2.4, { strength: 0.6 })],
    },
  },
]

/** From there on: a brass cuff, and a mitten that she has knitted. */
export const mitten: Glass = [
  {
    points: limb([0, -6, 0, 12], [9, 10]),
    colors: [PLUM],
    ...LEAD,
    painted: { ...ofLeather, round: 8 },
  },
  {
    points: [
      -13, 14, 12, 14, 19, 26, 27, 24, 30, 33, 20, 43, 13, 52, -2, 55, -15, 48,
      -19, 32,
    ],
    colors: [CREAM],
    light: 1.05,
    ...LEAD,
    painted: {
      ...ofWool,
      strokes: [
        line([13, 41, 16, 34, 20, 30], 2.6, { strength: 0.7 }),
        line([-10, 27, 0, 30, 10, 27], 2, { strength: 0.4 }),
        line([-11, 36, 0, 39, 9, 36], 2, { strength: 0.4 }),
      ],
    },
  },
  {
    points: limb([-13, 14, 0, 17, 13, 14], [5, 5.5, 5]),
    colors: [BRASS],
    outer: 4,
    painted: { ...ofBrass, round: 5 },
  },
]

/** Out of this comes all that he has to say. */
export const nozzle: Glass = [
  {
    points: [
      -11, -21, 14, -17, 40, -11, 52, -10, 60, -20, 72, -18, 74, 0, 72, 18, 60,
      20, 52, 10, 40, 11, 14, 17, -11, 21,
    ],
    colors: [BRASS],
    cut: (x) => (x < 52 ? 0 : 1),
    ...LEAD,
    painted: {
      ...ofBrass,
      round: 13,
      strokes: [
        line([13, -15, 17, 0, 13, 15], 3, { strength: 0.8 }),
        wash([20, -7, 46, -4], 4, 0.6, "light"),
        spot(ring(69, 0, 3, 11), "ink", { strength: 0.8 }),
      ],
    },
  },
]

/** All the air that he can't keep in. */
export const cheek: Glass = [
  disc(0, 0, 25, 23, "#f07ab8", {
    light: 1.1,
    outer: 4.5,
    painted: {
      deep: "#8a2c8c",
      high: "#ffe0d0",
      round: 17,
      strokes: [
        wash([3, -13, 11, -9, 14, -1], 5, 0.8, "light"),
        line([-14, 8, -6, 15, 4, 16], 2, { strength: 0.4 }),
      ],
    },
  }),
]

/** Half of his moustache. */
export const whisker = (way: 1 | -1): Glass => [
  {
    points: [0, -9, 20, -12, 41, 1, 57, -7, 54, 12, 34, 22, 12, 15, 0, 8].map(
      (value, i) => (i % 2 ? value : value * way),
    ),
    colors: [CREAM],
    light: 1.1,
    outer: 4.5,
    painted: {
      ...ofWool,
      strokes: between(
        [4, 0, 20, -5, 38, 7, 53, 1],
        [6, 5, 16, 10, 30, 15, 49, 8],
        3,
        (points) =>
          line(
            points.map((value, i) => (i % 2 ? value : value * way)),
            2.2,
            { strength: 0.6 },
          ),
      ),
    },
  },
]

export const brow = (way: 1 | -1): Glass => [
  {
    points: [-23, 7, -19, -6, 0, -13, 21, -5, 23, 6, 0, 2].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [CREAM],
    light: 1.1,
    outer: 4,
    painted: { ...ofWool, round: 6 },
  },
]

const EYES = {
  at: [
    [-16, 0],
    [38, 0],
  ],
  size: 19,
} as const
const HARMLESS = { ...EYES, isHarmless: true } as const

/** Pressed shut: pale lids, as his leather is too dark for a line to be seen on it. */
const shut: Glass = EYES.at.flatMap(([x, y]): Glass => [
  disc(x, y, 18, 14, PINK, { light: 0.95, outer: 4.5 }),
  {
    points: limb([x - 14, y + 1, x, y + 8, x + 14, y + 1], [3, 5, 3]),
    colors: [NIGHT],
    light: 0.5,
    outer: 2,
  },
])

export type EyeLook = keyof typeof eyeLooks
export const eyeLooks = {
  idle: eyes(EYES, "calm"),
  shut,
  hurt: shut,
  wide: eyes(HARMLESS, "wide"),
  // In the color of a lamp, until he comes.
  cross: eyes(HARMLESS, "angry"),
  angry: eyes(EYES, "angry"),
  tired: eyes(EYES, "tired"),
  dazed: eyes(EYES, "dazed"),
}

const TONGUE = "#ff8aa8"
const hole = (points: readonly number[]): Glass[number] => ({
  points,
  colors: [NIGHT],
  light: 0.4,
  outer: 4,
})

export type MouthLook = keyof typeof mouthLooks
/** He hangs it from his moustache, and it can open as wide as he is rude. */
export const mouthLooks = {
  idle: [hole(ellipse(0, 1, 15, 5))],
  small: [hole(ellipse(0, 3, 9, 8))],
  // Teeth on teeth
  grit: [
    hole([-24, -5, 0, -2, 24, -5, 23, 9, 0, 13, -23, 9]),
    {
      points: [-19, -1, 0, 2, 19, -1, 18, 5, 0, 8, -18, 5],
      isSharp: true,
      colors: ["#fff4d0", "#f0dcb0"],
      cut: (x: number) => Math.floor((x + 40) / 9) % 2,
      outer: 0,
      inner: 2,
      painted: { ...ofWool, round: 3 },
    },
  ],
  shout: [
    hole([-25, -8, 0, -5, 25, -8, 27, 12, 14, 30, -12, 31, -27, 13]),
    {
      points: [-17, -5, 0, -2, 17, -5, 15, 3, 0, 5, -15, 3],
      isSharp: true,
      colors: ["#fff4d0"],
      outer: 0,
    },
    disc(0, 21, 15, 8, TONGUE, { outer: 0 }),
  ],
  // His tongue hangs out of it, as far as it goes.
  pant: [
    hole([-20, -5, 0, -3, 20, -5, 20, 10, 0, 16, -20, 10]),
    {
      points: [-6, 3, 13, 3, 15, 20, 12, 33, 3, 37, -5, 31, -7, 18],
      colors: [TONGUE],
      outer: 3.5,
      painted: {
        deep: "#b03a7c",
        high: "#ffd8d0",
        round: 7,
        strokes: [line([4, 7, 4, 18, 3, 28], 2.4, { strength: 0.6 })],
      },
    },
  ],
} satisfies Record<string, Glass>

/** What he leaves in the air for a moment as he lets go: his own leather. It points up. */
export const smear: Glass = [
  {
    points: [-88, 0, -70, -86, -58, -14, -44, -6, -50, 4],
    isSharp: true,
    colors: [PLUM],
    light: 1.15,
    outer: 3,
    painted: ofLeather,
  },
  {
    points: [-46, 2, -22, -132, -2, -20, 12, -148, 34, 0, 0, 10],
    isSharp: true,
    colors: [PINK, PLUM],
    cut: (x) => (x < -4 ? 1 : 0),
    light: 1.2,
    outer: 3,
    painted: ofLeather,
  },
  {
    points: [30, 2, 50, -96, 62, -12, 88, -58, 90, 2, 60, 8],
    isSharp: true,
    colors: [OAK],
    light: 1.15,
    outer: 3,
    painted: ofOak,
  },
]

/** What was left of her. It has a point at the end. */
export const pipe: Glass = [
  {
    points: [-30, -112, 30, -112, 31, -44, 10, -2, -10, -2, -31, -44],
    isSharp: true,
    colors: [TIN],
    cut: (_, y) => (y < -44 ? 0 : 1),
    ...LEAD,
    painted: { deep: "#3a2c86", high: "#fff8dc", round: 20, grain: 1.57 },
  },
  {
    points: limb([-32, -46, 0, -42, 32, -46], [6, 6, 6]),
    colors: [BRASS],
    outer: 4,
    painted: { ...ofBrass, round: 5 },
  },
]

export const tiara: Glass = [
  {
    points: [-26, 4, -32, -20, -15, -8, 0, -28, 15, -8, 32, -20, 26, 4, 0, 8],
    isSharp: true,
    colors: [BRASS],
    light: 1.2,
    outer: 4.5,
    painted: ofBrass,
  },
  disc(0, -8, 5, 6, "#aef8ea", { light: 1.4, outer: 2 }),
]

/** What he brings, once they have thought of something: a rope to skip with. */
export const coil: Glass = [
  ...[-9, 0, 9].map((aside, i) => ({
    points: limb(
      ellipse(aside, 34 + i * 2, 24, 36, 14).concat(
        ellipse(aside, 34 + i * 2, 24, 36, 14).slice(0, 2),
      ),
      Array.from({ length: 15 }, () => 5.5),
    ),
    colors: ["#f2b84a"],
    light: 1.1,
    outer: 4.5,
    painted: { ...ofBrass, round: 5 },
  })),
  {
    points: limb([-30, 24, 0, 34, 32, 26], [7, 8, 7]),
    colors: ["#fff0c0"],
    light: 1.1,
    outer: 4.5,
    painted: { ...ofWool, round: 5 },
  },
]
/** Or an umbrella, rolled up. */
export const brolly: Glass = [
  {
    points: limb([0, 44, 0, 62, 8, 72, 18, 66, 18, 58], [4, 4, 4.5, 4.5, 4]),
    colors: [BRASS],
    outer: 4.5,
    painted: { ...ofBrass, round: 4 },
  },
  {
    points: [-13, 44, -17, -40, -5, -118, 0, -136, 5, -118, 17, -40, 13, 44],
    colors: [TEAL, CREAM],
    cut: (x, y) => (Math.floor((y + x * 1.6) / 34) & 1 ? 1 : 0),
    ...LEAD,
    painted: { deep: "#123a70", high: "#fffbe4", round: 11 },
  },
]
