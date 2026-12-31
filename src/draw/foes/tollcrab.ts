import { ember, dark, type Glance, melt } from "../glass/melt"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * Its bell has stood in the rain for so long that the bronze has turned green, and
 * the green has run down it. What lives in there is as warm as its bell is cold.
 */
const BRONZE = "#d9923a"
const GOLD = "#ffcf4a"
const SEA = "#2fb59a"
const FOAM = "#a4f2d0"
const DEEP = "#1c6f86"
const APRICOT = "#f58228"
const PEACH = "#ffb052"
const ROSE = "#c23f6e"
const WINE = "#5e1c64"
const PINK = "#ff8fb4"
const CREAM = "#fff0d0"
const EMBER = "#ffb63a"

/** The same from the other side. */
const mirrored = (glass: Glass): Glass =>
  glass.map(({ points, flow, ...rest }) => ({
    ...rest,
    points: points.map((value, i) => (i % 2 ? value : -value)),
    ...(flow && {
      flow: {
        ...flow,
        drops: flow.drops.map(
          ([x, y, color, light]) => [-x, y, color, light] as const,
        ),
        seams: flow.seams?.map(({ points: along, widths }) => ({
          points: along.map((value, i) => (i % 2 ? value : -value)),
          widths,
        })),
      },
    }),
  }))

const gem = (x: number, y: number, r: number): Shape =>
  melt(
    ellipse(x, y, r, r * 1.05, 12),
    [
      [x + r * 0.4, y - r, "#fff0a0", 1.5],
      [x - r, y + r, GOLD, 1.2],
    ],
    { outer: 2.8, milk: 0 },
  )

const bell: Glass = [
  melt(
    [
      -156, 4, -134, -28, -116, -92, -96, -144, -44, -177, 0, -184, 44, -177,
      96, -144, 116, -92, 134, -28, 156, 4, 0, 10,
    ],
    [
      [30, -170, FOAM, 1.25],
      [-40, -160, SEA, 1.1],
      [84, -128, FOAM, 1.15],
      [10, -112, SEA, 1.1],
      [-84, -112, SEA, 1],
      [-108, -66, DEEP, 0.95],
      [98, -70, SEA, 1.05],
      [-40, -60, "#58c890", 1.05],
      [46, -64, "#a8b850", 1.1],
      [-126, -14, BRONZE, 0.95],
      [-60, -12, "#e8a848", 1.1],
      [20, -14, BRONZE, 1.05],
      [120, -14, "#e8a848", 1.1],
    ],
    {
      seams: [
        {
          points: [-22, -190, -68, -140, -96, -84, -98, -36, -120, 14],
          widths: [0.8, 3.4, 4, 3.6, 2],
        },
        {
          points: [2, -190, -18, -140, -36, -88, -30, -36, -52, 14],
          widths: [0.8, 3.4, 4, 3.6, 2],
        },
        {
          points: [30, -190, 74, -142, 84, -90, 96, -40, 88, 14],
          widths: [0.8, 3.4, 4, 3.6, 2],
        },
      ],
      way: [0, 1],
      outer: 8,
      milk: 0.22,
    },
  ),
  // A garland of bronze runs around it, in waves.
  melt(
    [
      -127, -58, -96, -48, -62, -62, -30, -48, 0, -58, 32, -46, 64, -60, 96,
      -48, 127, -58, 130, -42, 98, -30, 64, -42, 32, -28, 0, -40, -30, -30, -62,
      -44, -96, -30, -130, -42,
    ],
    [
      [-110, -46, "#c8802a", 1],
      [-46, -46, GOLD, 1.15],
      [20, -42, "#ffe59a", 1.25],
      [80, -46, GOLD, 1.15],
      [120, -46, "#e0982f", 1.05],
    ],
    {
      seams: [
        {
          points: [
            -128, -50, -96, -39, -62, -53, -30, -39, 0, -49, 32, -37, 64, -51,
            96, -39, 128, -50,
          ],
          widths: [1, 1.8, 1],
        },
      ],
      way: [1, 0],
      outer: 5,
    },
  ),
  gem(-62, -76, 7),
  gem(0, -72, 8),
  gem(64, -74, 7),
  melt(
    [-166, -14, 0, -7, 166, -14, 172, -2, 170, 9, 0, 17, -170, 9, -172, -2],
    [
      [-150, 0, BRONZE, 1],
      [-80, 4, GOLD, 1.1],
      [10, 4, "#ffe59a", 1.3],
      [90, 4, GOLD, 1.15],
      [156, 0, BRONZE, 1.05],
    ],
    {
      seams: [
        { points: [-172, 3, -80, 6, 0, 4, 80, 8, 172, 0], widths: [1, 2.6, 1] },
      ],
      way: [1, 0],
      outer: 6.5,
    },
  ),
]

const crack = (points: Shape["points"], drops: Parameters<typeof melt>[1]) => [
  melt(points, drops, { isSharp: true, outer: 3, milk: 0 }),
]
const GREAT_CRACK = [
  26, -180, 38, -150, 20, -128, 48, -100, 26, -72, 46, -42, 38, -8, 30, -38, 10,
  -70, 32, -100, 6, -126, 24, -150,
]
const LEFT_CRACK = [
  -44, -172, -52, -140, -34, -118, -58, -88, -48, -54, -42, -86, -20, -118, -38,
  -140,
]
const RIGHT_CRACK = [
  92, -140, 74, -116, 90, -92, 70, -66, 82, -20, 88, -64, 104, -94, 88, -116,
]

/** Light comes out of the cracks when it is about to do something. */
const cracks = (points: Shape["points"]) => {
  const top = Math.min(...points.filter((_, i) => i % 2 === 1))
  const x = points[0]
  return {
    idle: crack(points, [
      [x, top, "#120a26", 0.4],
      [x, -20, "#5a2a5a", 0.6],
    ]),
    windup: crack(points, [
      [x, top, "#ff9a3a", 1.6],
      [x, -20, "#ffd05a", 1.9],
    ]),
    strike: crack(points, [
      [x, top, "#fff0a0", 1.9],
      [x, -20, "#ffd05a", 1.7],
    ]),
  }
}

const leg: Glass = [
  melt(
    [
      -4, -10, 20, -31, 42, -26, 51, 10, 58, 50, 58, 50, 44, 50, 36, 16, 27, -6,
      6, 12,
    ],
    [
      [4, -4, WINE, 0.95],
      [30, -26, APRICOT, 1.05],
      [44, 10, ROSE, 1],
      [52, 46, PEACH, 1.2],
    ],
    {
      seams: [
        { points: [-6, 4, 22, -20, 36, -10, 48, 40], widths: [1, 2.6, 2, 0.4] },
      ],
      outer: 6,
      way: [0, -1],
    },
  ),
]

const arm: Glass = [
  melt(
    limb([-6, 0, 24, -4, 54, 0], [14, 17, 14]),
    [
      [-6, 6, WINE],
      [24, -14, APRICOT, 1.1],
      [50, 4, ROSE],
    ],
    {
      seams: [{ points: [-10, 6, 20, 0, 44, -18], widths: [1, 3, 1] }],
      outer: 6,
      way: [1, 0],
    },
  ),
]

/** Its teeth, along the inside of a claw. */
const tooth = (points: Shape["points"], x: number, y: number): Shape =>
  melt(
    points,
    [
      [x, y, "#ffffff", 1.4],
      [x, y + 14, CREAM, 1.1],
    ],
    { isSharp: true, outer: 3 },
  )

/** The palm, and the jaw that doesn't move. */
const claw: Glass = [
  ...[60, 78].map((x, i) =>
    tooth(
      [x, 10 + i * 4, x + 8, -6 + i * 4, x + 15, 13 + i * 4],
      x + 8,
      -6 + i * 4,
    ),
  ),
  melt(
    [
      -12, 0, 6, -28, 34, -38, 56, -20, 58, 4, 88, 14, 114, 6, 114, 6, 98, 32,
      56, 42, 14, 34,
    ],
    [
      [2, 14, WINE, 0.95],
      [18, -20, APRICOT, 1.1],
      [44, -22, PEACH, 1.2],
      [44, 26, ROSE, 1],
      [76, 28, APRICOT, 1.05],
      [106, 12, CREAM, 1.35],
    ],
    {
      seams: [
        {
          points: [-14, 12, 16, 14, 44, 14, 74, 26, 110, 10],
          widths: [1, 3.4, 3, 2, 0.4],
        },
      ],
      outer: 6.5,
      way: [1, 0],
    },
  ),
  gem(20, -6, 8),
]
const pincer: Glass = [
  ...[26, 44].map((x) => tooth([x, 2, x + 7, 16, x + 15, 1], x + 7, 14)),
  melt(
    [-8, 8, -8, -18, 16, -38, 52, -36, 80, -8, 80, -8, 66, 4, 44, -4, 16, 8],
    [
      [-4, 0, ROSE, 1],
      [22, -28, PEACH, 1.2],
      [50, -24, APRICOT, 1.1],
      [76, -6, CREAM, 1.35],
    ],
    {
      seams: [
        { points: [-12, -2, 18, -16, 48, -20, 78, -8], widths: [1, 3, 2, 0.4] },
      ],
      outer: 6.5,
      way: [1, 0],
    },
  ),
]

/** One of its two eyes: a dark pearl with an ember in it. */
const eye = (which: 0 | 1) => {
  const look = (glance: Glance, color = EMBER): Glass => [
    dark(ellipse(0, 0, 21, 21, 14), { outer: 5 }),
    ...ember(
      {
        x: which === 0 ? 3 : 2,
        y: 0,
        a: 12.5,
        b: 12,
        inward: which === 0 ? 1 : -1,
        color,
        heart: "#ffd866",
      },
      glance,
    ),
  ]
  return {
    idle: look("calm"),
    windup: look("fierce", "#ff7a3a"),
    "windup toll": look("wide", "#ff7a3a"),
    strike: look("fierce", "#ff7a3a"),
    rest: look("tired"),
    "rest scuttle": look("dazed"),
  }
}

const stalk: Glass = [
  melt(
    limb([0, 8, 2, -18, 0, -46], [11, 7, 9]),
    [
      [0, 4, ROSE],
      [4, -20, APRICOT, 1.1],
      [0, -42, WINE, 0.95],
    ],
    {
      seams: [{ points: [-14, -2, 0, -16, 14, -34], widths: [1, 2.6, 1] }],
      outer: 5,
    },
  ),
]

const FRONT_LEGS = [28, 62, 98]
const BACK_LEGS = [-28, -62, -98]
const legParts = (at: readonly number[], name: string, glass: Glass) =>
  Object.fromEntries(
    at.map((x, i) => [`${name}${i}`, { at: [x, -50], glass } as const]),
  )
const allLegs = (
  of: (i: number, way: 1 | -1) => { turn?: number; y?: number },
) =>
  Object.fromEntries(
    [0, 1, 2].flatMap((i) => [
      [`front${i}`, of(i, 1)],
      [`back${i}`, of(i, -1)],
    ]),
  )

/** An old crab that lives in a cracked bell, and tolls it for whoever comes. */
export const tollcrab: FoeGlass = {
  scale: 0.57,
  scatters: 2.4,
  parts: {
    ...legParts(BACK_LEGS, "back", mirrored(leg)),
    ...legParts(FRONT_LEGS, "front", leg),
    body: { at: [0, -58] },
    // What nobody is to see: its soft back, curled up in the bell.
    curl: {
      on: "body",
      at: [0, -14],
      glass: [
        melt(
          [
            -96, 10, -100, -40, -78, -96, -20, -122, 42, -114, 88, -72, 98, -20,
            94, 10,
          ],
          [
            [10, -60, "#ffe0d8", 1.25],
            [-50, -90, PINK, 1.05],
            [60, -84, PINK, 1.1],
            [-80, -20, ROSE, 1],
            [80, -20, ROSE, 1],
          ],
          {
            seams: [
              {
                points: [
                  104, -30, 40, -96, -44, -92, -66, -34, -14, -10, 30, -34, 8,
                  -64,
                ],
                widths: [1, 4, 4, 3.4, 2, 0.4],
              },
            ],
            outer: 6.5,
          },
        ),
      ],
    },
    bell: { on: "body", at: [0, -34], hops: 0.2 },
    clapper: {
      on: "bell",
      at: [-34, -20],
      isBehind: true,
      late: 0.7,
      hangs: true,
      glass: [
        melt(
          [-5, 0, 5, 0, 7, 34, -7, 34],
          [
            [0, 0, BRONZE],
            [0, 34, GOLD, 1.1],
          ],
          { isSharp: true },
        ),
        melt(
          ellipse(0, 42, 19, 18, 14),
          [
            [6, 34, "#ffe59a", 1.4],
            [-10, 50, BRONZE, 1],
          ],
          { seams: [{ points: [-20, 40, 0, 46, 20, 38], widths: [1, 3, 1] }] },
        ),
      ],
    },
    inside: {
      on: "bell",
      isBehind: true,
      looks: {
        idle: [dark(ellipse(0, 0, 156, 20))],
        "windup toll": [
          melt(ellipse(0, 0, 156, 24), [
            [0, 6, "#ffe07a", 1.8],
            [-110, 0, "#ff7a2a", 1.4],
            [110, 0, "#ff7a2a", 1.4],
          ]),
        ],
      },
    },
    crown: {
      on: "bell",
      at: [0, -176],
      hops: 0.5,
      late: 0.1,
      glass: [
        melt(
          [
            -26, 8, -32, -18, -18, -42, 0, -49, 18, -42, 32, -18, 26, 8, 12, 8,
            16, -16, 9, -28, 0, -31, -9, -28, -16, -16, -12, 8,
          ],
          [
            [-24, 0, SEA, 1],
            [-14, -36, "#c8a848", 1.05],
            [12, -42, "#ffe59a", 1.3],
            [26, -8, GOLD, 1.1],
          ],
          { outer: 6 },
        ),
      ],
    },
    // The rope that it was once rung by.
    rope: {
      on: "crown",
      at: [0, -34],
      late: 0.35,
      bends: [3.1, 2.4, 1.9, 1.7, 1.6, 1.6],
      glass: [
        melt(
          [
            0, -6, 40, -8, 90, -7, 138, -7, 150, -13, 180, -16, 170, -6, 192, 0,
            192, 0, 170, 6, 180, 16, 150, 13, 138, 7, 90, 7, 40, 8, 0, 6,
          ],
          [
            [8, 0, WINE, 1],
            [60, 0, ROSE, 1.05],
            [110, 0, PINK, 1.15],
            [160, 0, CREAM, 1.3],
          ],
          {
            seams: Array.from({ length: 8 }, (_, i) => ({
              points: [i * 17, 11, i * 17 + 10, 2, i * 17 + 14, -11],
              widths: [0.6, 2.4, 0.6],
            })),
            outer: 5,
            way: [1, 0],
            fades: [172, 0, 196, 0],
          },
        ),
      ],
    },
    dome: { on: "bell", glass: bell },
    crack: { on: "bell", looks: cracks(GREAT_CRACK) },
    leftCrack: { on: "bell", looks: cracks(LEFT_CRACK) },
    rightCrack: { on: "bell", looks: cracks(RIGHT_CRACK) },
    backArm: { on: "body", at: [-92, -16], late: 0.06, glass: mirrored(arm) },
    backClaw: {
      on: "backArm",
      at: [-54, 0],
      late: 0.1,
      glass: mirrored(claw),
    },
    backPincer: {
      on: "backClaw",
      at: [-32, -18],
      isBehind: true,
      glass: mirrored(pincer),
    },
    shell: {
      on: "body",
      glass: [
        melt(
          [
            -148, -4, -122, -30, -56, -40, 0, -43, 56, -40, 122, -30, 148, -4,
            116, 28, 50, 40, -50, 40, -116, 28,
          ],
          [
            [-126, -4, WINE, 0.95],
            [-70, -26, APRICOT, 1.05],
            [-60, 28, ROSE, 1],
            [0, -30, PEACH, 1.15],
            [10, 24, ROSE, 1],
            [70, -20, PEACH, 1.2],
            [90, 22, APRICOT, 1.05],
            [136, -4, APRICOT, 1.1],
          ],
          {
            seams: [
              {
                points: [-152, 4, -90, -14, -20, 6, 40, 20, 110, 34],
                widths: [1, 4, 4, 3, 1],
              },
              {
                points: [-60, -48, -10, -24, 40, -12, 104, -20, 152, -6],
                widths: [1, 3, 3.6, 3, 1],
              },
            ],
            outer: 7,
            way: [1, 0],
          },
        ),
        gem(-104, 6, 8),
        gem(-78, 14, 6.5),
        gem(-56, 20, 5),
      ],
    },
    mouth: {
      on: "body",
      at: [76, 16],
      looks: {
        idle: [
          dark(
            [-36, -9, -36, -9, 0, 1, 38, -11, 38, -11, 28, 6, 0, 12, -26, 5],
            {
              outer: 3.6,
            },
          ),
        ],
        windup: [
          melt(
            [-36, -10, 0, -4, 38, -12, 32, 10, 0, 17, -30, 10],
            [
              [0, 0, "#ffffff", 1.25],
              [0, 16, CREAM, 1],
            ],
            {
              seams: [
                { points: [-40, -1, 0, 6, 40, -3], widths: [2, 3, 2] },
                ...[-24, -12, 0, 12, 24].map((x) => ({
                  points: [x, -14, x + 1, 3, x - 1, 18],
                  widths: [2, 2, 2],
                })),
              ],
              outer: 4,
            },
          ),
        ],
        strike: [
          dark([-36, -14, 0, -10, 38, -16, 34, 12, 0, 24, -30, 14], {
            outer: 4,
          }),
          melt(
            ellipse(4, 14, 18, 7, 12),
            [
              [4, 10, PINK, 1.1],
              [4, 20, ROSE, 1],
            ],
            { outer: 2 },
          ),
        ],
      },
    },
    farStalk: { on: "body", at: [56, -26], late: 0.45, glass: stalk },
    farEye: { on: "farStalk", at: [0, -56], blinks: true, looks: eye(0) },
    nearStalk: { on: "body", at: [100, -22], late: 0.45, glass: stalk },
    nearEye: { on: "nearStalk", at: [0, -56], blinks: true, looks: eye(1) },
    frontArm: { on: "body", at: [96, -14], late: 0.06, glass: arm },
    frontClaw: { on: "frontArm", at: [54, 0], late: 0.1, glass: claw },
    frontPincer: {
      on: "frontClaw",
      at: [32, -18],
      isBehind: true,
      glass: pincer,
    },
  },
  poses: {
    idle: {
      pose: {
        frontArm: { turn: -0.4, wide: -0.25 },
        frontClaw: { turn: -0.75 },
        backArm: { turn: 0.4, wide: -0.25 },
        backClaw: { turn: 0.75 },
      },
      steps: 20,
    },
    // It heaves its house up, as high as it can.
    "windup toll": {
      pose: {
        body: { y: 16 },
        curl: { tall: 0.1 },
        bell: { y: -40, turn: -0.04, tall: -0.07 },
        clapper: { y: 6 },
        farStalk: { turn: -0.35 },
        nearStalk: { turn: -0.2 },
        frontArm: { turn: -0.2, wide: -0.2 },
        frontClaw: { turn: -0.75 },
        frontPincer: { turn: -0.4 },
        backArm: { turn: 0.2, wide: -0.2 },
        backClaw: { turn: 0.75 },
        backPincer: { turn: 0.4 },
        ...allLegs(() => ({ y: 0 })),
      },
      steps: 26,
      ease: overshoot,
    },
    "strike toll": {
      pose: {
        body: { y: 14, tall: -0.12, wide: 0.06 },
        bell: { y: 10, wide: 0.07, tall: -0.08 },
        farStalk: { turn: -0.8 },
        nearStalk: { turn: 0.7 },
        frontArm: { turn: 0.1, wide: -0.6 },
        frontClaw: { turn: -0.7 },
        backArm: { turn: -0.1, wide: -0.6 },
        backClaw: { turn: 0.7 },
        ...allLegs((_, way) => ({ turn: way * -0.3, y: 8 })),
      },
      steps: 2,
    },
    "rest toll": {
      pose: {
        body: { y: 10 },
        bell: { y: 6, turn: 0.05 },
        farStalk: { turn: 0.5 },
        nearStalk: { turn: 0.65 },
        frontArm: { turn: 0.1, wide: -0.6 },
        frontClaw: { turn: 0 },
        backArm: { turn: -0.1, wide: -0.6 },
        backClaw: { turn: 0 },
        ...allLegs((_, way) => ({ turn: way * -0.2, y: 6 })),
      },
      steps: 16,
      ease: easeOut,
    },
    // It leans back, with both claws out ahead of it.
    "windup scuttle": {
      pose: {
        all: { x: -36, turn: -0.02 },
        body: { y: 4 },
        bell: { turn: -0.06, x: 4 },
        farStalk: { turn: 0.3 },
        nearStalk: { turn: 0.4 },
        frontArm: { turn: -0.3, wide: 0 },
        frontClaw: { turn: -0.25, wide: 0, tall: 0.12 },
        frontPincer: { turn: -0.75 },
        backArm: { turn: 1.1, x: 40 },
        backClaw: { turn: 0.9 },
        backPincer: { turn: 0.6 },
        ...allLegs((_, way) => ({ turn: way * 0.12 })),
      },
      steps: 18,
      ease: overshoot,
    },
    "strike scuttle": {
      pose: {
        all: { x: -40, turn: 0.02 },
        body: { x: 4 },
        bell: { turn: 0.04, x: 6 },
        farStalk: { turn: -0.4 },
        nearStalk: { turn: -0.3 },
        frontArm: { turn: -0.05, wide: 0 },
        frontClaw: { turn: -0.15, wide: -0.05, tall: 0.12 },
        frontPincer: { turn: -0.5 },
        backArm: { turn: 1, x: 40 },
        backClaw: { turn: 0.7 },
      },
      steps: 5,
    },
    // It ran into a wall, and its house came down over its ears.
    "rest scuttle": {
      pose: {
        body: { y: 14 },
        bell: { y: 22, turn: 0.09, x: 4 },
        farStalk: { turn: -0.55 },
        nearStalk: { turn: 0.75 },
        frontArm: { turn: 0, wide: -0.55 },
        frontClaw: { turn: -0.1 },
        frontPincer: { turn: -0.3 },
        backArm: { turn: 0, wide: -0.55 },
        backClaw: { turn: 0.1 },
        ...allLegs((_, way) => ({ turn: way * -0.42, y: 12 })),
      },
      steps: 9,
      ease: overshoot,
    },
    // Both claws go up over the bell, open, to break bits off it.
    "windup peal": {
      pose: {
        body: { y: -4 },
        bell: { tall: -0.05, y: 6 },
        farStalk: { turn: -0.25 },
        nearStalk: { turn: 0.15 },
        frontArm: { turn: -1.25, wide: 0.1 },
        frontClaw: { turn: -0.35, wide: 0.15, tall: 0.15 },
        frontPincer: { turn: -0.7 },
        backArm: { turn: 1.25, wide: 0.1 },
        backClaw: { turn: 0.35, wide: 0.15, tall: 0.15 },
        backPincer: { turn: 0.7 },
      },
      steps: 20,
      ease: overshoot,
    },
    "strike peal": {
      pose: {
        body: { y: 8 },
        bell: { tall: -0.1, wide: 0.06, y: 6 },
        farStalk: { turn: -0.5 },
        nearStalk: { turn: 0.5 },
        frontArm: { turn: -1.75, wide: 0.35 },
        frontClaw: { turn: -1.35 },
        backArm: { turn: 1.75, wide: 0.35 },
        backClaw: { turn: 1.35 },
      },
      steps: 3,
    },
    "rest peal": {
      pose: {
        body: { y: 8 },
        bell: { turn: -0.04, y: 4 },
        farStalk: { turn: 0.35 },
        nearStalk: { turn: 0.5 },
        frontArm: { turn: 0.1, wide: -0.55 },
        frontClaw: { turn: 0 },
        frontPincer: { turn: -0.2 },
        backArm: { turn: -0.1, wide: -0.55 },
        backClaw: { turn: 0 },
        backPincer: { turn: 0.2 },
        ...allLegs((_, way) => ({ turn: way * -0.1, y: 4 })),
      },
      steps: 16,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, attack, moodSteps, health }, time, walked }) {
    const pace = walked / (mood === "strike" ? 26 : 13)
    const breath = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    const isRunning = mood === "strike" && attack === "scuttle"
    /** Its claws go click, click, and then nothing for a while. */
    const click = (at: number) => {
      const when = (time + at) % 96
      return isCalm && when < 24
        ? -Math.abs(Math.sin((when * Math.PI) / 12))
        : 0
    }
    const snap =
      isRunning || (mood === "windup" && attack === "scuttle")
        ? Math.abs(Math.sin(moodSteps * 0.4)) * 0.5
        : 0
    /** The bell still rings for a while after a blow on it. */
    const ringing =
      mood === "strike" || mood === "rest"
        ? Math.sin(moodSteps * 0.85) * 0.05 * Math.exp(-moodSteps / 16)
        : 0
    const strain = mood === "windup" ? Math.sin(time * 1.3) * 0.012 : 0
    const reel = mood === "rest" ? Math.sin(time * 0.12) * 0.14 : 0
    /** One more crack when it is down to half, and another near its end. */
    const opened = (from: number) => (health < from ? 0 : -1)
    return {
      body: {
        y: isCalm ? -Math.abs(Math.sin(pace)) * 5 + breath * 2 : breath * 2,
        turn: isRunning ? Math.sin(pace * 2) * 0.025 : 0,
      },
      bell: { turn: ringing + strain + Math.sin(pace) * 0.02 },
      curl: { tall: breath * 0.02 },
      leftCrack: { wide: opened(170), tall: opened(170) },
      rightCrack: { wide: opened(85), tall: opened(85) },
      farStalk: { turn: Math.sin(time * 0.045) * 0.1 + reel },
      nearStalk: { turn: Math.sin(time * 0.051 + 1) * 0.1 - reel },
      frontArm: { turn: breath * 0.05 },
      backArm: { turn: -Math.sin(time * 0.06 + 1) * 0.05 },
      frontPincer: { turn: click(0) * 0.45 + snap - 0.12 },
      backPincer: { turn: -click(50) * 0.45 - snap + 0.12 },
      ...allLegs((i, way) => {
        const step = pace + i * 2.1 + (way > 0 ? 0 : 1)
        const isUp = isCalm || isRunning
        return {
          turn: isUp ? Math.sin(step) * (isRunning ? 0.2 : 0.1) : 0,
          y: isUp ? Math.min(0, Math.cos(step)) * (isRunning ? 14 : 7) : 0,
        }
      }),
    }
  },
  splinters: [SEA, GOLD, APRICOT, FOAM, BRONZE, PINK],
  pool: { colors: ["#1f8a72", "#b87a28", "#1f8a72"], width: 330 },
}
