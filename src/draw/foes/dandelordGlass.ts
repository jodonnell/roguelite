import { line, ring, round, spot, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { flipped, limb } from "../glass/shapes"

/*
 * What a Dandelord is cut from. Its hair is a rose window of seven tufts, and all else is
 * thin and green, and dressed for dinner.
 */

export const LEAF = "#5ab83e"
export const LEAF_LIGHT = "#e8ff8a"
const LEAF_DEEP = "#0e4a52"
export const SILK = "#dfe8ff"
export const SILK_LIGHT = "#fffdec"
const SILK_DEEP = "#7070d8"
const HAIR_LINE = "#5a58c0"
const SILK_SHADED = "#98a4f0"
export const GOLD = "#f2b030"
const NIGHT = "#12122e"
const VELVET = "#b05ad8"
const VELVET_DEEP = "#4a1a8a"
const VELVET_LIGHT = "#f0b8ff"
const HUSK = "#c8a06a"

const silk = { deep: SILK_DEEP, high: SILK_LIGHT }
const green = { deep: LEAF_DEEP, high: LEAF_LIGHT }
const velvet = { deep: VELVET_DEEP, high: VELVET_LIGHT }

/** A place so far out, this way off the x axis. */
const out = (far: number, way: number) => [
  Math.cos(way) * far,
  Math.sin(way) * far,
]

/** One parachute: its stalk with the seed at its root, and the star that it opens into. */
const parachute = (way: number, far: number): Stroke[] => {
  const star = out(far * 0.62, way)
  return [
    line([...out(24, way * 0.7), ...star], 3, {
      paint: HAIR_LINE,
      strength: 0.9,
    }),
    ...[-0.24, -0.12, 0, 0.12, 0.24].map((aside) =>
      line([...star, ...out(far * 0.97, way + aside * 0.9)], 2.3, {
        paint: HAIR_LINE,
        strength: 0.85,
      }),
    ),
  ]
}

/** A fringe of fine hairs, longest in the middle of each of the three. */
const fringe = Array.from({ length: 15 }, (_, i) => {
  const way = (i / 14 - 0.5) * 1.06
  const bulge = Math.abs(Math.sin((way / 1.06 + 0.5) * Math.PI * 3))
  return out((i % 2 ? 73 : 65) + bulge * 5 - Math.abs(way) * 9, way)
}).flat()

/** A seventh of its hair, with its root at 0, 0: three parachutes side by side. */
export const tuft: Glass = [
  {
    points: [
      ...out(12, -0.45),
      ...out(40, -0.5),
      ...fringe,
      ...out(40, 0.5),
      ...out(12, 0.45),
    ],
    colors: [SILK],
    isSharp: true,
    light: 1.24,
    outer: 3.6,
    painted: {
      ...silk,
      round: 15,
      relief: 0.6,
      grain: 0,
      strokes: [
        wash([30, -26, 38, 0, 30, 26], 26, 0.6, SILK_DEEP),
        ...parachute(0, 76),
        ...parachute(-0.35, 71),
        ...parachute(0.35, 71),
      ],
    },
  },
]

/** The down right behind its face. */
export const down: Glass = [
  {
    points: Array.from({ length: 18 }, (_, i) =>
      out(i % 2 ? 41 : 48, (i / 18) * Math.PI * 2),
    ).flat(),
    colors: [SILK_SHADED],
    light: 1,
    outer: 3,
    painted: { ...silk, round: 14, relief: 0.8 },
  },
]

/** Nothing but light: what it has breathed in shines through its hair. */
export const shine: Glass = [
  {
    points: round(0, 0, 50),
    colors: [SILK_LIGHT],
    light: 1.7,
    outer: 0,
    painted: { high: SILK_LIGHT },
  },
]

/** Where its hair was, there are only the holes for it. */
const pits: Stroke[] = [
  [-20, -15, 2],
  [-9, -23, 2.1],
  [4, -25, 2.2],
  [17, -20, 2.1],
  [-13, -12, 2.2],
  [-1, -16, 2.4],
  [11, -14, 2.3],
  [25, -11, 1.9],
].map(([x, y, r]) => spot(round(x, y, r, r * 0.8), "ink", { strength: 0.6 }))

export const skull: Glass = [
  {
    points: [
      -33, -2, -27, -21, -12, -32, 6, -33, 23, -25, 34, -7, 34, 9, 25, 24, 10,
      32, -8, 32, -24, 24, -33, 12,
    ],
    colors: ["#b4ec4e"],
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#3aa04e",
      high: "#fcffb0",
      round: 20,
      relief: 0.9,
      strokes: [
        ...pits,
        // A worried line or two: it has had them since it first saw a mirror.
        line([-16, 27, -6, 30, 4, 29], 2, { strength: 0.35 }),
        wash([-26, 14, -10, 27, 12, 27], 9, 0.4),
      ],
    },
  },
]

/** A cheek lies under its moustache, and swells with what it holds in. */
export const cheek: Glass = [
  {
    points: round(0, 0, 13, 12),
    colors: ["#b4ec4e"],
    light: 1.3,
    outer: 3.6,
    painted: {
      deep: "#3aa04e",
      high: "#fcffb0",
      round: 11,
      strokes: [spot(round(0, 1, 6, 4), "#ff9a8a", { strength: 0.5, soft: 4 })],
    },
  },
]

const EYES = { color: "#ffb82a", high: "#fff6b0", dark: NIGHT }
export const nearEye = (look: Look): Glass =>
  lampEye({ ...EYES, size: 11, x: -12, y: -7, inward: 1 }, look)
/** It sits at 0, 0, as it is behind a monocle. */
export const farEye = (look: Look): Glass =>
  lampEye({ ...EYES, size: 10, x: 0, y: 0, inward: -1 }, look)

export const monocle: Glass = [
  {
    points: round(0, 0, 18, 18.5),
    colors: ["#dcffb0"],
    light: 1.6,
    outer: 3,
    painted: {
      deep: "#5ac07a",
      high: "#fffff0",
      round: 6,
      strokes: [line(ring(0, 0, 15.6), 4.6, { width: [4.6], paint: GOLD })],
    },
  },
]

/** A tuft of silk over each eye. `way` is where it gets thin. */
export const brow = (way: 1 | -1): Glass => [
  {
    points: [-9, 2, -5, -4, 3, -5, 11, -1, 14, 4, 6, 2, -2, 2, -7, 5].map(
      (value, i) => (i % 2 ? value : value * way),
    ),
    colors: [SILK],
    light: 1.35,
    outer: 3,
    painted: { ...silk, round: 4 },
  },
]

const half: readonly number[] = [
  -1, -3, 8, -5, 18, 0, 25, 0, 28, -5, 24, -8, 27, -13, 34, -10, 36, -1, 30, 8,
  20, 11, 8, 8, -1, 4,
]
const waxed: readonly Stroke[] = [
  line([2, 1, 12, 4, 24, 5, 31, -1], 2.2, { strength: 0.6 }),
  line([6, -1, 14, 2, 22, 2], 1.6, { strength: 0.5 }),
]
/** Half a moustache, curled up at its end, and waxed each morning. */
export const moustache = (way: 1 | -1): Glass => [
  {
    points: way > 0 ? half : flipped(half),
    colors: [SILK],
    light: 1.25,
    outer: 3.6,
    painted: {
      ...silk,
      round: 5,
      strokes: waxed.map((stroke) => ({
        ...stroke,
        points: way > 0 ? stroke.points : flipped(stroke.points),
      })),
    },
  },
]

export const mouth: Glass = [
  {
    points: round(0, 6, 9, 9),
    colors: [NIGHT],
    light: 0.3,
    outer: 2.4,
    painted: {
      deep: NIGHT,
      high: NIGHT,
      relief: 0.2,
      strokes: [spot(round(1, 12, 5, 2.6), VELVET, { strength: 0.8 })],
    },
  },
]

/** The only one that is left, when all others have flown. It lies along the x axis. */
export const lastHair: Glass = [
  {
    points: [
      -2, -3, 20, -2.8, 30, -10, 41, -11, 47, 0, 41, 11, 30, 10, 20, 2.8, -2, 3,
    ],
    colors: [SILK],
    light: 1.6,
    outer: 3.6,
    painted: {
      ...silk,
      strokes: [
        line([22, 0, 41, -7], 2, { paint: HAIR_LINE }),
        line([22, 0, 44, 0], 2, { paint: HAIR_LINE }),
        line([22, 0, 41, 7], 2, { paint: HAIR_LINE }),
      ],
    },
  },
]

/** Its stalk is hollow, and does for a waistcoat: with lapels, and two gold buttons. */
export const chest: Glass = [
  {
    points: [
      -7, -8, 7, -8, 11, 4, 16, 16, 14, 28, 7, 38, 6, 46, -6, 46, -7, 38, -14,
      28, -16, 16, -11, 4,
    ],
    colors: [LEAF],
    light: 1.15,
    outer: 5,
    painted: {
      ...green,
      round: 11,
      strokes: [
        line([-10, 6, -5, 20, 0, 36], 3, { strength: 0.7 }),
        line([11, 6, 7, 20, 1, 36], 3, { strength: 0.7 }),
        spot(round(1, 17, 2.8), GOLD),
        spot(round(1, 27, 2.8), GOLD),
      ],
    },
  },
]

const TAIL_VEINS = [line([2, 0, 20, 1, 42, 0], 2.8, { strength: 0.6 })]
/** One of the two tails of its coat, along the x axis. */
export const tail: Glass = [
  {
    points: [
      -4, -7, 10, -11, 20, -8, 24, -12, 35, -7, 52, 2, 34, 7, 24, 10, 20, 7, 8,
      9, -4, 6,
    ],
    colors: [LEAF],
    light: 0.95,
    outer: 4.6,
    painted: { ...green, round: 7, strokes: TAIL_VEINS },
  },
]

/** A root that would be a leg, if it ever had to walk: and a shoe that it grew for show. */
export const leg = (way: 1 | -1): Glass => [
  {
    points: limb(
      [0, -3, 2 * way, 12, -2 * way, 25, 1 * way, 40],
      [6, 5, 3.8, 4.2],
    ),
    colors: [HUSK],
    light: 1.25,
    outer: 4.4,
    painted: {
      deep: "#6a3a5a",
      high: "#ffe8b0",
      round: 5,
      strokes: [line([-4, 22, 2, 24], 2, { strength: 0.6 })],
    },
  },
]
export const shoe: Glass = [
  {
    points: [
      -7, -4, 5, -5, 13, 0, 22, -3, 25, -12, 31, -8, 29, 4, 20, 9, -7, 9,
    ],
    colors: [HUSK],
    light: 1.25,
    outer: 4.2,
    painted: { deep: "#6a3a5a", high: "#ffe8b0", round: 6 },
  },
]

/** A thin sleeve, and a leaf for a hand: both along the x axis. */
export const arm: Glass = [
  {
    points: limb([-2, 0, 14, 2, 30, 0], [5.5, 4.2, 4.6]),
    colors: [LEAF],
    light: 1.05,
    outer: 4.2,
    painted: { ...green, round: 5 },
  },
]
export const hand: Glass = [
  {
    points: [
      -5, -5, 7, -8, 11, -17, 20, -10, 28, -14, 34, -5, 50, 1, 35, 6, 30, 14,
      20, 9, 12, 15, 7, 7, -5, 5,
    ],
    colors: [LEAF],
    light: 1.15,
    outer: 4.6,
    painted: {
      ...green,
      round: 8,
      strokes: [
        line([-2, 0, 18, 0, 42, 1], 3, { strength: 0.75 }),
        line([9, 0, 16, -9], 2.2, { strength: 0.55 }),
        line([20, 0, 28, -8], 2.2, { strength: 0.55 }),
        line([10, 1, 15, 9], 2.2, { strength: 0.55 }),
        line([21, 1, 29, 8], 2.2, { strength: 0.55 }),
      ],
    },
  },
]

const collarTip = (x: number): Stroke =>
  line([x * 0.5, -5, x, 9], 2.2, { strength: 0.55 })
export const ruff: Glass = [
  {
    points: [
      -31, -6, -16, -11, 0, -8, 16, -11, 31, -6, 21, 3, 18, 15, 8, 6, 0, 17, -8,
      6, -18, 15, -21, 3,
    ],
    colors: [LEAF],
    isSharp: true,
    light: 1.08,
    outer: 4.6,
    painted: {
      ...green,
      round: 6,
      strokes: [collarTip(-17), collarTip(0), collarTip(17)],
    },
  },
]

const knot: Shape = {
  points: round(0, 0, 5.2),
  colors: [GOLD],
  light: 1.4,
  outer: 2.8,
  painted: { high: "#fff4b0" },
}
export const bow: Glass = [
  {
    points: [
      -2, -4, -18, -11, -21, 0, -18, 11, -2, 4, 2, 4, 18, 11, 21, 0, 18, -11, 2,
      -4,
    ],
    colors: [VELVET],
    light: 1.4,
    outer: 4.2,
    painted: {
      ...velvet,
      round: 7,
      strokes: [
        line([-5, 0, -16, -5], 2.2, { strength: 0.6 }),
        line([5, 0, 16, 5], 2.2, { strength: 0.6 }),
      ],
    },
  },
  knot,
]
