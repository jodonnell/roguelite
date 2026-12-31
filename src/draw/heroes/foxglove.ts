import { dark, ember, type Glance, melt, wisp } from "../glass/melt"
import { crescent, ribbons } from "../glass/sweep"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import type { HeroGlass } from "./figure"
import { type Change, fallenWith, hold, holdBoth, type Moves } from "./moves"

/*
 * She is a flower at dusk: violet all over, and the green of her fireflies. They
 * light her lantern, her eyes, and whatever of her is near them.
 */
const PLUM = "#4a1f86"
const VIOLET = "#8a35d8"
const ORCHID = "#d05ae0"
const BLUSH = "#ffc0f0"
const SKIN = "#c87a4a"
const FIRE = "#c8ff5a"
const PALE_FIRE = "#f4ffc0"
const LEAF = "#4fb04a"
const WOOD = "#9a6a3e"

/** The spots inside a foxglove, that show her fireflies the way in. */
const spot = (x: number, y: number, a: number, b: number): Shape =>
  melt(
    ellipse(x, y, a, b, 10),
    [
      [x, y - b * 0.4, "#fff4ff", 1.6],
      [x, y + b, "#ffc4f6", 1.5],
    ],
    { outer: 2.6, milk: 0, streaks: 0 },
  )

const face = (glance: Glance): Glass =>
  [-11, 12].flatMap((x) =>
    ember(
      {
        x,
        y: 0,
        a: 8.5,
        b: 9,
        inward: x < 0 ? 1 : -1,
        color: FIRE,
        heart: "#efffa8",
      },
      glance,
    ),
  )

const arm = (light: number): Glass => [
  melt(
    [36, -7, 46, -10, 57, -6, 58, 4, 49, 10, 37, 8],
    [
      [44, -6, SKIN, light],
      [52, 8, "#8a4636", light],
    ],
    { outer: 5 },
  ),
  // A sleeve that opens like a flower.
  melt(
    [
      -9, -8, 10, -10, 28, -13, 46, -20, 46, -20, 42, -6, 48, 4, 48, 4, 38, 8,
      40, 19, 40, 19, 22, 13, 6, 10, -9, 8,
    ],
    [
      [-6, 0, PLUM, light],
      [14, -4, VIOLET, light],
      [30, 4, ORCHID, light * 1.05],
      [46, 0, BLUSH, light * 1.25],
    ],
    {
      seams: [
        { points: [-12, -2, 14, -3, 44, -7], widths: [1, 2.4, 0.6] },
        { points: [-4, 5, 16, 4, 39, 9], widths: [0.6, 2, 0.6] },
      ],
      way: [1, 0],
      outer: 5,
    },
  ),
]

const leg = (light: number): Glass => [
  melt(
    [-10, -8, 10, -8, 9, 18, -10, 18],
    [
      [0, -4, PLUM, light],
      [0, 14, VIOLET, light],
    ],
  ),
  // Its toe is curled.
  melt(
    [-12, 14, 0, 10, 11, 15, 24, 23, 33, 14, 33, 14, 36, 30, 27, 40, -11, 40],
    [
      [-4, 18, ORCHID, light],
      [6, 30, VIOLET, light],
      [30, 24, BLUSH, light * 1.1],
      [-8, 38, PLUM, light],
      [24, 38, PLUM, light],
    ],
    { seams: [{ points: [-14, 28, 6, 30, 26, 24], widths: [1, 2.4, 0.5] }] },
  ),
]

/** One petal of her skirt, from the waist down to its tip. */
const petal = (x: number, toX: number, toY: number, light: number): Shape => {
  const lean = (toX - x) * 0.55
  return melt(
    [
      x - 7,
      -34,
      x + 7,
      -34,
      x + lean + 13,
      toY - 24,
      toX + 5,
      toY - 5,
      toX,
      toY,
      toX,
      toY,
      toX - 7,
      toY - 6,
      x + lean - 13,
      toY - 24,
    ],
    [
      [x, -30, PLUM, light],
      [x + lean - 8, toY - 24, VIOLET, light],
      [x + lean + 8, toY - 20, ORCHID, light * 1.05],
      [toX, toY - 3, BLUSH, light * 1.3],
    ],
    {
      seams: [
        {
          points: [x, -36, x + lean * 0.9, toY - 22, toX, toY - 5],
          widths: [1, 2.2, 0.4],
        },
      ],
      outer: 4.5,
      milk: 0.15,
    },
  )
}

/** One lock of hair, that starts at the left and ends in light. */
const lock = (points: readonly number[], thick: number, from: string): Shape =>
  wisp(
    points,
    thick,
    [
      [6, 0, PLUM, 0.95],
      [40, 0, from, 1.05],
      [74, 0, ORCHID, 1.15],
      [104, 0, BLUSH, 1.35],
    ],
    { outer: 4, way: [1, 0], fades: [86, 0, 118, 0], milk: 0.15 },
  )

/** It hardly weighs a thing: it skips, floats, and rides on its staff. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const hop = Math.abs(lift)
  return {
    lean: 0.1,
    y: -hop * 13,
    bodyTurn: swing * 0.04,
    ...hold(54, -72 - hop * 5, -1.78 + swing * 0.08),
    farHandX: -52 + swing * 8,
    farHandY: -74 - hop * 8,
    nearLegX: 10 + swing * 15,
    nearLegY: -Math.max(0, lift) * 10,
    nearLegTurn: -swing * 0.95,
    farLegX: -8 - swing * 15,
    farLegY: -Math.max(0, -lift) * 10,
    farLegTurn: swing * 0.95,
  }
}

const moves: Partial<Moves> = {
  idle: (time) => {
    const breath = Math.sin(time * 0.055)
    return {
      y: -1 - breath,
      helmTurn: breath * 0.03,
      nearLegX: 13,
      farLegX: -13,
      ...hold(56, -63, -1.52 + Math.sin(time * 0.055 - 0.8) * 0.03),
      farHandX: -42,
      farHandY: -48 + breath * 1.5,
    }
  },
  running,
  stride: 185,
  rising: {
    lean: 0.1,
    bodyTurn: 0.05,
    ...hold(52, -98, -1.95),
    farHandX: -56,
    farHandY: -58,
    nearLegX: 8,
    nearLegY: -4,
    nearLegTurn: 0.5,
    farLegX: -14,
    farLegTurn: 0.85,
  },
  // It hangs from the staff as from a parasol.
  falling: (time) => ({
    // She sways under it.
    lean: -0.05 + Math.sin(time * 0.13) * 0.09,
    ...hold(40, -128, -1.6),
    farHandX: -62,
    farHandY: -92,
    nearLegX: 12,
    nearLegY: -3,
    nearLegTurn: -0.1 + Math.sin(time * 0.13 - 0.9) * 0.4,
    farLegX: -12,
    farLegY: -8,
    farLegTurn: 0.25 + Math.sin(time * 0.13 - 1.2) * 0.4,
  }),
  // The lantern drives it on from behind.
  dashing: {
    lean: 0.16,
    y: -16,
    bodyTurn: 0.1,
    weaponX: 34,
    weaponY: -22,
    weaponTurn: -3.2,
    nearHandX: 40,
    nearHandY: -36,
    farHandX: 14,
    farHandY: -36,
    nearLegX: 22,
    nearLegY: -10,
    nearLegTurn: -1,
    farLegX: -20,
    farLegY: -8,
    farLegTurn: 1.1,
  },
  swings: [
    {
      windup: {
        y: -5,
        lean: -0.1,
        tall: 1.06,
        bodyTurn: -0.1,
        ...holdBoth(4, -112, -2.65),
      },
      cuts: [
        {
          lean: 0.12,
          bodyX: 10,
          bodyTurn: 0.08,
          ...hold(74, -74, -0.12),
          farHandX: -60,
          farHandY: -98,
          nearLegX: 30,
          farLegX: -30,
          farLegY: -6,
          farLegTurn: 0.6,
        },
      ],
      ease: (part) => 1 - (1 - part) ** 4.4,
    },
    {
      windup: {
        lean: -0.05,
        tall: 0.95,
        bodyTurn: -0.12,
        ...holdBoth(-32, -62, -3.35),
      },
      // Up it goes, and nearly off the ground with it.
      cuts: [
        {
          y: -9,
          lean: 0.02,
          tall: 1.08,
          bodyX: 10,
          ...hold(76, -98, -0.6 - Math.PI * 2),
          farHandX: -54,
          farHandY: -52,
          nearLegX: 14,
          nearLegTurn: 0.25,
          farLegX: -14,
          farLegTurn: 0.55,
        },
      ],
      ease: (part) => 1 - (1 - part) ** 4.4,
    },
  ],
  // She has hardly landed when the staff is upright again.
  slammed: {
    tall: 0.94,
    bodyY: 12,
    lean: 0.05,
    helmTurn: 0.08,
    ...hold(58, -76, -1.3),
    farHandX: -64,
    farHandY: -98,
    nearLegX: 26,
    nearLegTurn: -0.35,
    farLegX: -26,
    farLegY: -3,
    farLegTurn: 0.4,
  },
  casting: {
    y: -8,
    tall: 1.07,
    lean: -0.05,
    ...hold(46, -124, -1.5),
    farHandX: -60,
    farHandY: -104,
  },
  // The staff lies on its lantern.
  fallen: fallenWith([50, -26, -0.335], undefined, 0.34),
  // Round goes the lantern over her head.
  proud: (time) => ({
    y: -Math.abs(Math.sin(time * 0.16)) * 16,
    tall: 1.04,
    helmTurn: -0.1,
    ...hold(34, -132, -1.5 + Math.sin(time * 0.16) * 0.55),
    farHandX: -58,
    farHandY: -108 + Math.sin(time * 0.32) * 8,
    nearLegTurn: -0.2,
    farLegTurn: 0.35,
  }),
  // She looks in on her fireflies, and waves at them.
  bored: (time) => ({
    lean: 0.05,
    helmTurn: -0.14,
    helmX: 4,
    ...hold(62, -44, -1.38 + Math.sin(time * 0.09) * 0.05),
    farHandX: -56,
    farHandY: -104 + Math.sin(time * 0.38) * 11,
  }),
  boredSteps: 120,
}

/** A witch who wears a foxglove, with fireflies in the lantern on her staff. */
export const foxglove: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 6, y: -86, turn: 0 },
    hat: { x: 6, y: -50 },
    eyes: { x: 19, y: -23 },
    nearShoulder: { x: 20, y: -80 },
    farShoulder: { x: -20, y: -80 },
    cape: { x: -12, y: -104 },
    hanging: [0.75, 0.35, 0.2, 0.45, 0.7].map((by) => Math.PI / 2 + by),
  },
  helm: [
    // Her face is in the shade of the flower, but for her chin.
    melt(
      [-22, -46, 12, -52, 44, -46, 48, -24, 38, 0, 14, 10, -8, 3, -20, -16],
      [
        [10, -40, "#12082a", 0.4],
        [-14, -22, "#1c0f3c", 0.45],
        [34, -26, "#24123f", 0.5],
        [0, 2, "#7a3a5a", 0.7],
        [28, 2, SKIN, 1.15],
      ],
      { milk: 0, streaks: 0.4 },
    ),
    wisp([14, -5, 22, -1, 30, -2, 35, -8], 1.5, [[24, -2, "#2a0f38", 0.4]], {
      outer: 0.8,
    }),
    // One lock has got out from under the hat.
    wisp(
      [-20, -50, -36, -30, -30, -8, -14, 4, -18, 18, -30, 18],
      9,
      [
        [-26, -44, PLUM],
        [-32, -14, VIOLET, 1.05],
        [-18, 6, ORCHID, 1.15],
        [-28, 18, BLUSH, 1.3],
      ],
      { outer: 4.5, way: [0, 1] },
    ),
  ],
  // A foxglove, with its stalk hanging over behind.
  hat: [
    dark([-44, 4, -20, -6, 4, -8, 30, -5, 46, 3, 26, 16, 2, 19, -24, 15], {
      outer: 3,
    }),
    melt(
      [
        -74, 9, -74, 9, -48, -8, -35, -38, -22, -72, -15, -94, -24, -111, -45,
        -113, -66, -98, -66, -98, -63, -118, -38, -136, -5, -134, 14, -112, 20,
        -78, 32, -40, 47, -10, 74, 9, 74, 9, 54, 6, 38, 14, 38, 14, 20, 5, 2,
        13, 2, 13, -14, 4, -34, 13, -34, 13, -50, 6,
      ],
      [
        [-60, -106, FIRE, 1.1],
        [-34, -128, LEAF, 1],
        [2, -124, "#5a3ab0", 1],
        [2, -94, VIOLET, 1.05],
        [-14, -58, VIOLET, 1.05],
        [20, -52, "#a840e0", 1.1],
        [-34, -20, ORCHID, 1.05],
        [34, -18, ORCHID, 1.1],
        [-60, 6, BLUSH, 1.25],
        [2, 10, BLUSH, 1.25],
        [62, 6, BLUSH, 1.3],
      ],
      {
        seams: [
          {
            points: [
              -58, -112, -30, -124, -4, -108, -10, -66, -26, -28, -34, 16,
            ],
            widths: [0.8, 2.6, 3.4, 3.2, 1.2],
          },
          {
            points: [2, -122, 8, -88, 14, -50, 28, -16, 38, 18],
            widths: [0.5, 2.4, 3.2, 1.2],
          },
        ],
        way: [0, -1],
        milk: 0.16,
      },
    ),
    spot(0, -62, 3.4, 4.6),
    spot(-6, -44, 4.4, 5.8),
    spot(7, -27, 5.4, 6.8),
    spot(-10, -14, 6, 7),
  ],
  eyes: {
    calm: face("calm"),
    tired: face("tired"),
    fierce: face("fierce"),
    hurt: face("hurt"),
  },
  body: [
    petal(-15, -42, 8, 0.8),
    petal(15, 43, 8, 0.85),
    petal(-8, -22, 14, 0.95),
    petal(9, 24, 14, 1),
    petal(0, 1, 17, 1.05),
    melt(
      [-22, -66, 0, -62, 22, -66, 25, -44, 20, -29, -20, -29, -25, -44],
      [
        [-16, -56, PLUM],
        [12, -58, VIOLET, 1.05],
        [18, -36, ORCHID, 1.05],
        [-14, -34, VIOLET],
      ],
      { seams: [{ points: [14, -70, 2, -50, 6, -26], widths: [1, 2.6, 1] }] },
    ),
    // A tendril is her belt.
    wisp(
      [-27, -30, -12, -25, 8, -26, 24, -32, 29, -24, 21, -19, 16, -25],
      4.4,
      [
        [-24, -28, LEAF],
        [8, -26, FIRE, 1.2],
        [26, -24, PALE_FIRE, 1.3],
      ],
      { outer: 3.4, way: [1, 0] },
    ),
  ],
  nearArm: arm(1),
  farArm: arm(0.72),
  nearLeg: leg(1),
  farLeg: leg(0.72),
  // Her hair, tied behind.
  cape: [
    lock([0, 0, 24, -13, 52, -11, 80, -21, 112, -15], 9, VIOLET),
    lock([0, 0, 26, 12, 54, 9, 80, 21, 108, 17], 8, PLUM),
    lock([0, 0, 28, 1, 60, 5, 92, -3, 120, 4], 9, VIOLET),
  ],
  weapon: [
    // A staff that has grown, with a crook from which the lantern hangs.
    melt(
      [
        -60, -3, -20, -6, 30, -4, 80, -6, 112, -6, 134, -2, 144, 14, 140, 32,
        126, 38, 126, 38, 132, 26, 131, 12, 122, 5, 106, 4, 70, 5, 20, 5, -24,
        4, -60, 4,
      ],
      [
        [-50, 0, "#5a3658"],
        [-8, 0, WOOD],
        [48, 0, "#b8844a", 1.05],
        [104, 0, WOOD],
        [136, 10, LEAF, 1.1],
        [128, 34, FIRE, 1.2],
      ],
      {
        seams: [
          {
            points: [-60, 3, -10, -3, 40, 3, 90, -3, 128, 0],
            widths: [1, 2, 0.6],
          },
        ],
        outer: 4.5,
        way: [1, 0],
      },
    ),
    melt(
      [118, 22, 124, 34, 119, 48, 98, 58, 78, 50, 72, 35, 78, 20, 98, 12],
      [
        [94, 34, "#ffffff", 2],
        [84, 24, PALE_FIRE, 1.8],
        [104, 48, FIRE, 1.6],
        [76, 42, "#8ae04a", 1.4],
        [114, 24, "#8ae04a", 1.4],
      ],
      {
        seams: [
          { points: [122, 29, 98, 21, 72, 30], widths: [2.6, 1.6, 2.6] },
          { points: [122, 41, 98, 48, 72, 40], widths: [2.6, 1.6, 2.6] },
        ],
        outer: 4,
      },
    ),
    wisp(
      [112, 14, 120, 24, 121, 35, 120, 46, 112, 56],
      4.5,
      [
        [120, 24, LEAF],
        [120, 46, FIRE, 1.1],
      ],
      { outer: 3.4 },
    ),
  ],
  weaponLength: 143,
  bladeLight: ["#eaffae", "#c8ff5a", "#f6ffd6"],
  sweeps: {
    blade: crescent(["#dcff7a", "#7cc828", "#f2ffb0"]),
    body: ribbons([VIOLET, ORCHID, BLUSH]),
  },
  ownColors: [VIOLET, ORCHID, FIRE, BLUSH],
  lights: [
    { on: "weapon", at: [98, 35], color: "#a8e83c", reach: 62, trail: 22 },
    { on: "cape", color: "#a03cc8", trail: 12 },
  ],
  pool: ["#8a30a8", "#7a9c2a"],
  sways: 0.6,
}
