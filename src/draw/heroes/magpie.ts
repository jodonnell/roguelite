import { mix } from "../between"
import { dark, ember, type Glance, melt, wisp } from "../glass/melt"
import { crescent, ribbons } from "../glass/sweep"
import type { Glass, Shape } from "../glass/paintPart"
import type { HeroGlass } from "./figure"
import { type Change, fallenWith, hold, type Moves } from "./moves"

/*
 * Its colors are those of the bird: a blue so deep that green and violet swim in
 * it, and moonlit white. Gold is only on what it has stolen.
 */
const INK = "#1b2f7a"
const BLUE = "#2f6fd0"
const SHEEN = "#1fa3b0"
const VIOLET = "#6a4fd0"
const SKY = "#8fd0ff"
const MOON = "#f2f8ff"
const GOLD = "#ffcf4a"
const EYES = "#a8f4ff"

/** The far hand and the knife in it. */
const holdFar = (x: number, y: number, turn: number): Change => ({
  farHandX: x,
  farHandY: y,
  farWeaponTurn: turn,
})

const crouching: Change = {
  nearLegX: 28,
  nearLegTurn: -0.2,
  farLegX: -30,
  farLegTurn: 0.12,
}

/**
 * It hops along as magpies do: its head stays behind for a moment and then darts
 * ahead, and its arms beat like wings.
 */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const hop = Math.abs(lift)
  const dart = Math.sin(stride * 2 + 0.6)
  const beat = Math.sin(stride * 2 - 0.5)
  return {
    lean: 0.27,
    y: -hop * 11,
    bodyY: 9 - hop * 7,
    helmX: dart * 8,
    helmY: -dart * 2,
    helmTurn: -0.1 + dart * 0.07,
    ...hold(-26, -78 - beat * 13, -3 + beat * 0.2),
    ...holdFar(-60, -92 - beat * 13, 3.45 - beat * 0.2),
    nearLegX: 8 + swing * 20,
    nearLegY: -Math.max(0, lift) * 17,
    nearLegTurn: -swing * 1.1,
    farLegX: -8 - swing * 20,
    farLegY: -Math.max(0, -lift) * 17,
    farLegTurn: swing * 1.1,
  }
}

/** It holds its head at one tilt, and then all at once at another. */
const TILTS = [0, 0.2, 0.2, -0.13, 0, 0.13]
const TILT_STEPS = 52
const tiltAt = (time: number) => {
  const at = Math.floor(time / TILT_STEPS)
  const part = Math.min(1, (time % TILT_STEPS) / 5)
  return mix(TILTS[at % TILTS.length], TILTS[(at + 1) % TILTS.length], part)
}

const flick = (part: number) => 1 - (1 - part) ** 4.4

const moves: Partial<Moves> = {
  // It is never quite still.
  idle: (time) => {
    const breath = Math.sin(time * 0.1)
    return {
      bodyY: 7 + breath * 2,
      helmTurn: tiltAt(time),
      ...crouching,
      ...hold(58, -58 + breath * 2, -0.62 + Math.sin(time * 0.1 - 0.8) * 0.06),
      ...holdFar(-58, -48 + breath * 2, 2.72 + breath * 0.05),
    }
  },
  running,
  stride: 200,
  rising: {
    lean: 0.3,
    ...hold(-20, -74, -3.05),
    ...holdFar(-60, -88, 3.35),
    nearLegX: 22,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -16,
    farLegY: -4,
    farLegTurn: 1,
  },
  // Its arms are spread as if it could fly.
  falling: (time) => ({
    lean: 0.12,
    ...hold(
      66,
      -108 + Math.sin(time * 0.45) * 13,
      -0.7 + Math.sin(time * 0.45 - 0.7) * 0.3,
    ),
    ...holdFar(
      -68,
      -112 + Math.sin(time * 0.45) * 13,
      3.9 - Math.sin(time * 0.45 - 0.7) * 0.3,
    ),
    nearLegX: 20,
    nearLegY: -16,
    nearLegTurn: -0.7,
    farLegX: -18,
    farLegY: -16,
    farLegTurn: 0.7,
  }),
  dashing: {
    lean: 0.58,
    tall: 0.8,
    y: -9,
    helmTurn: -0.35,
    ...hold(-34, -74, -3),
    ...holdFar(-60, -92, 3.3),
    nearLegX: 4,
    nearLegY: -8,
    nearLegTurn: 0.9,
    farLegX: -20,
    farLegY: -12,
    farLegTurn: 1.3,
  },
  // One knife, and then the other.
  swings: [
    {
      windup: {
        lean: -0.05,
        bodyY: 6,
        bodyTurn: -0.12,
        ...hold(8, -112, -2.6),
        ...holdFar(-58, -60, 2.75),
      },
      cuts: [
        {
          lean: 0.16,
          bodyX: 16,
          bodyY: 6,
          bodyTurn: 0.1,
          ...crouching,
          ...hold(78, -72, -0.1),
          ...holdFar(-62, -88, 2.9),
        },
        {
          lean: 0.14,
          bodyX: 30,
          bodyY: 6,
          bodyTurn: 0.08,
          ...crouching,
          nearLegX: 44,
          ...hold(-2, -98, -2.5),
          ...holdFar(44, -84, -0.3),
        },
      ],
      ease: flick,
    },
    {
      windup: {
        lean: -0.02,
        tall: 0.92,
        bodyY: 8,
        bodyTurn: -0.12,
        ...hold(-26, -62, -3.35),
        ...holdFar(-52, -112, 3.7),
      },
      cuts: [
        {
          lean: 0.1,
          bodyX: 16,
          ...crouching,
          ...hold(72, -94, -0.6 - Math.PI * 2),
          ...holdFar(-46, -122, 3.8),
        },
        {
          lean: 0.18,
          tall: 0.92,
          bodyX: 30,
          bodyY: 6,
          bodyTurn: 0.08,
          ...crouching,
          nearLegX: 44,
          ...hold(-16, -72, -3.1 - Math.PI * 2),
          ...holdFar(44, -76, Math.PI * 2 - 0.2),
        },
      ],
      ease: flick,
    },
  ],
  plungeWindup: {
    tall: 0.86,
    ...hold(26, -122, 1.1),
    ...holdFar(-22, -122, 2),
    nearLegX: 20,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -12,
    farLegY: -16,
    farLegTurn: 0.8,
  },
  plunging: {
    tall: 1.12,
    ...hold(24, -66, Math.PI / 2 - 0.06),
    ...holdFar(-20, -66, Math.PI / 2 + 0.06),
    nearLegX: 14,
    nearLegY: -26,
    nearLegTurn: -0.8,
    farLegX: -8,
    farLegY: -22,
    farLegTurn: 0.8,
  },
  // On both knives and both feet.
  slammed: {
    tall: 0.92,
    bodyY: 14,
    ...hold(62, -78, Math.PI / 2 - 0.1),
    ...holdFar(-58, -78, Math.PI / 2 + 0.1),
    nearLegX: 34,
    nearLegTurn: -0.6,
    farLegX: -32,
    farLegTurn: 0.6,
  },
  // One knife before it, and one behind.
  fallen: fallenWith([60, -18, 0.02], [-215, -18, Math.PI], 0.12),
  // It struts, and spreads its wings.
  proud: (time) => {
    const beat = Math.sin(time * 0.3)
    return {
      y: -Math.abs(Math.sin(time * 0.15)) * 20,
      bodyTurn: -0.1,
      helmTurn: -0.12,
      ...hold(66, -100 - beat * 14, -0.6 + beat * 0.25),
      ...holdFar(-66, -104 - beat * 14, 3.8 - beat * 0.25),
    }
  },
  // Two hops, and then it looks at itself in its knife.
  bored: (time) => {
    const hops = time < 44 ? Math.abs(Math.sin((time / 22) * Math.PI)) : 0
    const looks = Math.min(1, Math.max(0, (time - 48) / 8))
    return {
      y: -hops * 24,
      tall: 1 + hops * 0.05,
      bodyY: 7,
      nearLegTurn: -0.2 - hops * 0.4,
      farLegTurn: 0.12 + hops * 0.4,
      helmTurn: looks * (time % 40 < 20 ? 0.16 : -0.1),
      ...hold(58 + looks * 8, -58 - looks * 28, -0.62 - looks * 0.75),
      ...holdFar(-58, -48 - hops * 24, 2.72 + hops * 0.5),
    }
  },
  boredSteps: 130,
}

/** A knife like the beak of a bird. */
const knife: Glass = [
  melt(
    [-16, -4, -10, -7, 14, -5, 14, 5, -10, 7, -16, 4],
    [
      [-12, 0, VIOLET],
      [14, 0, INK],
    ],
    { outer: 4 },
  ),
  melt(
    [
      18, -9, 44, -8, 72, -13, 96, -25, 114, -32, 114, -32, 106, -8, 86, 8, 54,
      15, 18, 10,
    ],
    [
      [22, 8, "#9fb8e8", 0.95],
      [52, -6, MOON, 1.5],
      [84, 6, "#bfe4ff", 1.35],
      [110, -26, "#ffffff", 1.7],
    ],
    {
      seams: [
        { points: [14, 6, 48, 6, 80, -3, 112, -30], widths: [2.6, 2.2, 0.8] },
      ],
      way: [1, 0],
    },
  ),
  wisp(
    [8, -22, 17, -15, 15, 0, 17, 15, 8, 22],
    5,
    [
      [16, 0, "#fff0b0", 1.3],
      [10, 20, GOLD],
      [10, -20, GOLD],
    ],
    { outer: 4 },
  ),
]

/** One of seven in its collar, that turn white towards their tips. */
const feather = (at: number): Shape => {
  const turn = at * 0.31
  const place = (aside: number, along: number) =>
    [
      6 + Math.sin(turn) * along + Math.cos(turn) * aside,
      -44 + Math.cos(turn) * along - Math.sin(turn) * aside,
    ] as const
  const long = 96 - Math.abs(at) * 3
  const bow = at < 0 ? 3 : -3
  return melt(
    [
      ...place(-8, 22),
      ...place(8, 22),
      ...place(14, long - 30),
      ...place(10, long - 10),
      ...place(bow, long + 3),
      ...place(bow, long + 3),
      ...place(-10, long - 10),
      ...place(-14, long - 30),
    ],
    [
      [...place(0, 30), INK, 0.9],
      [...place(-6, long - 34), at % 2 ? SHEEN : BLUE, 1],
      [...place(6, long - 30), at % 2 ? BLUE : VIOLET, 1],
      [...place(0, long - 9), MOON, 1.7],
      [...place(0, long + 4), "#ffffff", 1.8],
    ],
    {
      seams: [
        {
          points: [
            ...place(0, 24),
            ...place(-bow, long - 30),
            ...place(0, long - 10),
          ],
          widths: [1.4, 2, 0.4],
        },
      ],
      outer: 4,
      milk: 0.1,
      way: [0, -1],
    },
  )
}

const face = (glance: Glance): Glass =>
  [-13, 12].flatMap((x) =>
    ember(
      {
        x,
        y: x < 0 ? 0 : -1,
        a: 10,
        b: 9.5,
        inward: x < 0 ? 1 : -1,
        color: EYES,
        heart: "#ffffff",
      },
      glance,
    ),
  )

const arm = (from: string, to: string): Glass => [
  melt(
    [-10, -9, 12, -12, 34, -9, 44, -11, 41, 0, 44, 10, 34, 9, 12, 11, -10, 9],
    [
      [-6, 0, from],
      [20, -8, to, 1.05],
      [24, 8, INK],
      [42, 0, MOON, 1.1],
    ],
    {
      seams: [{ points: [-12, 6, 10, -2, 26, -12], widths: [1, 2.6, 1] }],
      way: [1, 0],
      outer: 5,
    },
  ),
  melt(
    [36, -8, 47, -11, 58, -5, 58, 5, 48, 10, 37, 8],
    [
      [44, -6, "#5a78c8"],
      [52, 8, INK],
    ],
    { outer: 5 },
  ),
]

const leg = (light: number): Glass => [
  melt(
    [-10, -8, 11, -8, 10, 18, -11, 18],
    [
      [0, -4, INK, light],
      [0, 16, BLUE, light],
    ],
  ),
  melt(
    [-13, 14, 0, 9, 12, 13, 25, 22, 34, 27, 34, 27, 28, 40, -12, 40],
    [
      [-6, 18, SKY, light],
      [10, 24, "#4f86d8", light],
      [28, 36, INK, light],
      [-8, 38, INK, light],
    ],
    { seams: [{ points: [-15, 30, 4, 30, 22, 18], widths: [1, 2.6, 0.6] }] },
  ),
]

/** A thief in a hood, with a collar of feathers, a long tail and two knives. */
export const magpie: HeroGlass = {
  moves,
  anatomy: {
    scale: 0.69,
    neck: { x: 8, y: -90, turn: 0 },
    hat: { x: 2, y: -92 },
    eyes: { x: 26, y: -42 },
    nearShoulder: { x: 20, y: -76 },
    farShoulder: { x: -20, y: -76 },
    cape: { x: -14, y: -84 },
    hanging: [1.5, 1.15, 1.3, 1.6, 1.35].map((by) => Math.PI / 2 + by),
  },
  collar: [-3, 3, -2, 2, -1, 1, 0].map(feather),
  helm: [
    melt(
      [
        -30, 2, -52, -22, -54, -58, -34, -90, 4, -102, 40, -90, 58, -58, 56,
        -22, 38, 2, 4, 8,
      ],
      [
        [10, -98, SKY, 1.15],
        [-22, -78, BLUE, 1.05],
        [-46, -48, SHEEN, 1],
        [-30, -28, BLUE, 1],
        [-26, -2, VIOLET, 0.95],
        [10, 4, INK, 0.9],
        [44, -84, VIOLET, 1.05],
      ],
      {
        seams: [
          {
            points: [30, -104, -6, -84, -28, -48, -20, -14, -6, 12],
            widths: [1, 3.4, 3.4, 1.4],
          },
        ],
        milk: 0.12,
      },
    ),
    // The white that magpies wear, around the dark.
    melt(
      [
        -16, -38, -8, -62, 16, -78, 42, -74, 58, -56, 58, -30, 47, -4, 47, -4,
        26, -8, 0, -14,
      ],
      [
        [4, -72, "#ffffff", 1.8],
        [-12, -36, "#cfe4ff", 1.5],
        [40, -8, "#b8d4ff", 1.4],
        [56, -50, MOON, 1.7],
      ],
      { outer: 4, milk: 0.4 },
    ),
    dark(
      [
        -9, -38, -2, -58, 18, -70, 40, -67, 53, -52, 53, -32, 46, -11, 46, -11,
        24, -15, 2, -19,
      ],
      { outer: 3 },
    ),
  ],
  // The tip of the hood.
  hat: [
    melt(
      [
        26, 6, 16, -16, -8, -28, -44, -24, -62, -10, -62, -10, -40, -12, -26,
        -2, -28, 8,
      ],
      [
        [16, 0, SKY, 1.1],
        [-8, -18, BLUE, 1.1],
        [-30, -18, SHEEN, 1.1],
        [-58, -12, MOON, 1.3],
      ],
      {
        seams: [
          {
            points: [22, 10, 2, -8, -22, -17, -52, -14],
            widths: [3, 2.4, 0.5],
          },
        ],
        way: [-1, 0],
      },
    ),
  ],
  eyes: {
    calm: face("calm"),
    tired: face("tired"),
    fierce: face("fierce"),
    hurt: face("hurt"),
  },
  // Four thin points of light.
  gleam: [
    {
      points: [0, -19, 4, -4, 19, 0, 4, 4, 0, 19, -4, 4, -19, 0, -4, -4],
      colors: ["#fff6b0"],
      isSharp: true,
      light: 1.9,
      outer: 2.5,
    },
  ],
  body: [
    melt(
      [-26, -60, 26, -60, 31, -14, 26, 6, 0, 10, -26, 6, -31, -14],
      [
        [-20, -50, INK],
        [14, -46, BLUE],
        [22, -4, SHEEN, 1.05],
        [-18, 0, VIOLET],
      ],
      {
        seams: [{ points: [-10, -64, 6, -30, -8, 14], widths: [1, 3, 1] }],
      },
    ),
    wisp(
      [-33, -22, -14, -13, 10, -12, 33, -21],
      7,
      [
        [-28, -18, "#d8952a"],
        [4, -13, "#fff0b0", 1.35],
        [28, -18, GOLD],
      ],
      { outer: 4, way: [1, 0] },
    ),
  ],
  nearArm: arm(BLUE, SHEEN),
  farArm: arm(INK, BLUE),
  nearLeg: leg(1),
  farLeg: leg(0.7),
  // The long tail of the bird, that shines green and violet.
  cape: [
    melt(
      [
        0, -8, 30, -17, 70, -20, 104, -14, 124, -4, 124, -4, 100, 0, 70, -3, 30,
        -2, 0, 0,
      ],
      [
        [8, -6, INK],
        [40, -12, SHEEN, 1.1],
        [76, -12, VIOLET, 1.1],
        [112, -8, SKY, 1.3],
      ],
      {
        seams: [
          { points: [0, -4, 40, -9, 80, -11, 118, -5], widths: [2, 2, 0.6] },
        ],
        way: [1, 0],
        fades: [104, 0, 126, 0],
      },
    ),
    melt(
      [
        0, 8, 30, 14, 60, 18, 92, 16, 112, 6, 112, 6, 92, 0, 60, -2, 30, -3, 0,
        0,
      ],
      [
        [8, 6, BLUE],
        [36, 8, VIOLET, 1.05],
        [66, 10, SHEEN, 1.1],
        [100, 8, MOON, 1.35],
      ],
      {
        seams: [{ points: [0, 4, 36, 6, 72, 9, 106, 7], widths: [2, 2, 0.6] }],
        way: [1, 0],
        fades: [92, 0, 114, 0],
      },
    ),
  ],
  weapon: knife,
  farWeapon: knife,
  weaponLength: 112,
  bladeLight: ["#e2f6ff", "#9fdcff", "#ffffff"],
  sweeps: {
    blade: crescent(["#b8ecff", "#3f9cf0", "#a8b0ff"]),
    body: ribbons([VIOLET, SKY, SHEEN]),
  },
  ownColors: [BLUE, MOON, SHEEN, VIOLET],
  lights: [{ on: "cape", color: "#3f6fd8", trail: 13 }],
  pool: ["#5a3ab8", "#2a6cc0"],
  sways: 0.3,
}
