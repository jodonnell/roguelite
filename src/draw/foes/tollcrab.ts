import { ember, dark, type Glance, melt } from "../glass/melt"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { Foe } from "@/src/sim/foes/foe"
import { clawsOf } from "@/src/sim/foes/tollcrabClaws"
import { CELL } from "@/src/sim/grid"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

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

/** The same glass, with every place in it somewhere else. */
const placed = (
  glass: Glass,
  across: (x: number) => number,
  down: (y: number) => number,
): Glass => {
  const all = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? down(value) : across(value)))
  return glass.map(({ points, flow, ...rest }) => ({
    ...rest,
    points: all(points),
    ...(flow && {
      flow: {
        ...flow,
        drops: flow.drops.map(
          ([x, y, color, light]) => [across(x), down(y), color, light] as const,
        ),
        seams: flow.seams?.map((seam) => ({
          ...seam,
          points: all(seam.points),
        })),
      },
    }),
  }))
}

/** The same from the other side. */
const mirrored = (glass: Glass): Glass =>
  placed(
    glass,
    (x) => -x,
    (y) => y,
  )

const movedTo = (dx: number, dy: number, glass: Glass): Glass =>
  placed(
    glass,
    (x) => x + dx,
    (y) => y + dy,
  )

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

/** Its bell alone, when it flings it. */
export const flungBell: Glass = [...bell, ...cracks(GREAT_CRACK).strike]

/** The rope of light that it hauls itself up by. */
const HAUL_LENGTH = 300
const haul: Glass = [
  melt(
    [-8, 0, -7, -HAUL_LENGTH, 7, -HAUL_LENGTH, 8, 0],
    [
      [0, 0, GOLD, 1.7],
      [0, -100, CREAM, 1.8],
      [0, -200, GOLD, 1.7],
      [0, -HAUL_LENGTH, CREAM, 1.8],
    ],
    {
      seams: Array.from({ length: 15 }, (_, i) => ({
        points: [-10, -i * 20 - 2, 0, -i * 20 - 13, 10, -i * 20 - 18],
        widths: [0.4, 2, 0.4],
      })),
      isSharp: true,
      outer: NO_LEAD,
    },
  ),
]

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

/** One of the two bones of an arm. */
const BONE = 118
const arm: Glass = [
  melt(
    limb([-8, 0, BONE * 0.45, -5, BONE + 8, 0], [16, 21, 15]),
    [
      [-6, 6, WINE],
      [BONE * 0.4, -14, APRICOT, 1.1],
      [BONE * 0.75, 8, ROSE, 1.05],
      [BONE, -4, PEACH, 1.15],
    ],
    {
      seams: [
        {
          points: [-14, 8, BONE * 0.4, -2, BONE * 0.8, -8, BONE + 12, -20],
          widths: [1, 3.4, 2.4, 0.6],
        },
      ],
      outer: 6,
      way: [1, 0],
    },
  ),
  melt(
    limb([BONE * 0.56, -23, BONE * 0.6, 0, BONE * 0.56, 19], [6, 8, 6]),
    [
      [BONE * 0.6, -20, "#fff0a0", 1.35],
      [BONE * 0.56, 16, "#e8963a", 1.05],
    ],
    { outer: 4 },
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

/** The palm, and the jaw that doesn't move, about the middle of the claw. */
const claw: Glass = movedTo(-50, 7, [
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
])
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
    "windup hang": look("wide", "#ff7a3a"),
    "windup drop": look("wide", "#ff7a3a"),
    "strike drop": look("wide", "#ff7a3a"),
    "strike fling": look("wide", "#ff7a3a"),
    strike: look("fierce", "#ff7a3a"),
    rest: look("tired"),
    "rest scuttle": look("dazed"),
    "rest drop": look("dazed"),
    "rest crack": look("dazed"),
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

const SCALE = 0.57
/** Its claws fill the boxes that the rules have for them. */
const CLAW_SIZE = 1.3
/** Where an arm begins on each side, from the middle of its feet. */
const SHOULDER = { x: 92, y: -70 }
/** Its arms end so far from the middle of a claw. */
const IN_PALM = 26

/** Puts a claw where the rules have it, with an arm that gets there. */
const reachOut = (foe: Foe, which: 0 | 1) => {
  const { box } = clawsOf(foe)[which]
  const way = which ? -1 : 1
  const ahead = ((box.left + box.right) / 2 - foe.x) * foe.facing
  const x = ahead / SCALE
  const y = ((box.top + box.bottom) / 2 - foe.y) / SCALE
  const [far, down] = [x * way - SHOULDER.x, y - SHOULDER.y]
  const turn = Math.atan2(down, far)
  const length = Math.max(40, Math.hypot(far, down) - IN_PALM)
  // It stretches a little if it has to, and else its elbow goes up.
  const stretch = Math.max(1, length / (2 * BONE))
  const bent = Math.acos(length / (2 * BONE * stretch))
  return {
    claw: { x, y, turn: turn * way, wide: CLAW_SIZE - 1, tall: CLAW_SIZE - 1 },
    arm: {
      x: SHOULDER.x * way,
      y: SHOULDER.y,
      turn: (turn - bent) * way,
      wide: stretch - 1,
    },
    hand: { turn: 2 * bent * way },
  }
}

/** The top of its bell is so far over its feet, in the room. */
const BELL_TOP = 178

/** An old crab that lives in a cracked bell, and tolls it for whoever comes. */
export const tollcrab: FoeGlass = {
  scale: SCALE,
  scatters: 2.4,
  // It is too heavy to be squashed much, and its claws are where they hit.
  gives: 0.2,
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
    haul: { on: "bell", at: [0, -212], glass: haul, light: GOLD },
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
    backArm: { glass: mirrored(arm) },
    backHand: { on: "backArm", at: [-BONE, 0], glass: mirrored(arm) },
    backClaw: { late: 0.05, glass: mirrored(claw) },
    backPincer: {
      on: "backClaw",
      at: [18, -11],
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
    frontArm: { glass: arm },
    frontHand: { on: "frontArm", at: [BONE, 0], glass: arm },
    frontClaw: { late: 0.05, glass: claw },
    frontPincer: {
      on: "frontClaw",
      at: [-18, -11],
      isBehind: true,
      glass: pincer,
    },
  },
  poses: {
    // It hums, with its claws at both sides of the bell, and listens.
    "windup echo": {
      pose: {
        body: { y: 6 },
        bell: { y: -10, tall: -0.05 },
        farStalk: { turn: -0.7 },
        nearStalk: { turn: 0.6 },
      },
      steps: 52,
      ease: creep,
    },
    "strike echo": {
      pose: {
        body: { y: 10 },
        bell: { y: 2, wide: 0.05, tall: -0.04 },
        farStalk: { turn: -0.5 },
        nearStalk: { turn: 0.5 },
        frontPincer: { turn: -0.6 },
        backPincer: { turn: 0.6 },
      },
      steps: 4,
    },
    // One claw behind an ear that it doesn't have.
    "rest echo": {
      pose: {
        body: { y: 8 },
        bell: { y: -14, turn: 0.08, tall: -0.06 },
        farStalk: { turn: 0.1 },
        nearStalk: { turn: 0.35 },
        frontPincer: { turn: -0.5 },
      },
      steps: 16,
      ease: easeOut,
    },
    // It crouches, looks up, and takes hold of its rope.
    "windup hang": {
      pose: {
        frontClaw: { turn: -0.45 },
        backClaw: { turn: 0.45 },
        body: { y: 18 },
        bell: { y: 4, tall: -0.1 },
        farStalk: { turn: -0.15 },
        nearStalk: { turn: 0.1 },
        ...allLegs((_, way) => ({ turn: way * -0.25, y: 2 })),
      },
      steps: 44,
      ease: creep,
    },
    // It hangs by it, and its legs dangle.
    "strike hang": {
      pose: {
        frontClaw: { turn: -0.45 },
        backClaw: { turn: 0.45 },
        body: { y: -6 },
        bell: { y: -4, tall: -0.06 },
        farStalk: { turn: 0.5 },
        nearStalk: { turn: 0.9 },
        ...allLegs((i, way) => ({ turn: way * (0.3 - i * 0.12), y: -20 })),
      },
      steps: 12,
    },
    // It pulls its legs in, and looks down at whoever is there.
    "windup drop": {
      pose: {
        body: { y: -12 },
        bell: { y: 0, tall: -0.06, wide: -0.04 },
        farStalk: { turn: 0.8 },
        nearStalk: { turn: 1.2 },
        ...allLegs((_, way) => ({ turn: way * -0.5, y: -16 })),
      },
      steps: 34,
      ease: creep,
    },
    "strike drop": {
      pose: {
        body: { y: 4 },
        bell: { y: 4, tall: -0.02, wide: -0.05 },
        farStalk: { turn: -0.6 },
        nearStalk: { turn: 0.5 },
        frontPincer: { turn: -0.6 },
        backPincer: { turn: 0.6 },
        ...allLegs((_, way) => ({ turn: way * -0.6, y: -14 })),
      },
      steps: 4,
    },
    // The bell came down over all of it, and is stuck.
    "rest drop": {
      pose: {
        body: { y: 16, tall: -0.1 },
        bell: { y: 26, turn: -0.07 },
        farStalk: { turn: -0.7 },
        nearStalk: { turn: 0.8 },
        ...allLegs((_, way) => ({ turn: way * -0.5, y: 14 })),
      },
      steps: 7,
      ease: easeOut,
    },
    // It takes its own house by the brim, and leans back with it.
    "windup fling": {
      pose: {
        body: { y: 6, turn: -0.06 },
        bell: { y: -26, turn: -0.16, x: -4, tall: -0.12 },
        farStalk: { turn: 0.4 },
        nearStalk: { turn: 0.6 },
      },
      steps: 50,
      ease: creep,
    },
    // Now it sits there with nothing on, and is ashamed of it.
    "strike fling": {
      pose: {
        body: { y: 8 },
        bell: { wide: -1, tall: -1 },
        curl: { tall: 0.08 },
        farStalk: { turn: 0.2 },
        nearStalk: { turn: 0.45 },
      },
      steps: 3,
    },
    "rest fling": {
      pose: {
        body: { y: 10 },
        bell: { y: -8, turn: 0.13, tall: -0.05 },
        farStalk: { turn: 0.3 },
        nearStalk: { turn: 0.5 },
        ...allLegs((_, way) => ({ turn: way * -0.1, y: 4 })),
      },
      steps: 9,
      ease: easeOut,
    },
    // It has had enough of being bounced on: it ducks, and hums.
    "windup shrug": {
      pose: {
        body: { y: 18, tall: -0.08 },
        bell: { y: 12, tall: -0.14, wide: 0.05 },
        farStalk: { turn: -0.5 },
        nearStalk: { turn: 0.5 },
        ...allLegs((_, way) => ({ turn: way * -0.35, y: 12 })),
      },
      steps: 34,
      ease: creep,
    },
    "strike shrug": {
      pose: {
        body: { y: 0 },
        bell: { y: -14, tall: 0, wide: -0.04 },
        farStalk: { turn: -0.8 },
        nearStalk: { turn: 0.8 },
        frontPincer: { turn: -0.7 },
        backPincer: { turn: 0.7 },
      },
      steps: 3,
    },
    "rest shrug": {
      pose: {
        body: { y: 10 },
        bell: { y: -10, turn: -0.08, tall: -0.05 },
        farStalk: { turn: 0.4 },
        nearStalk: { turn: 0.6 },
        ...allLegs((_, way) => ({ turn: way * -0.2, y: 6 })),
      },
      steps: 14,
      ease: easeOut,
    },
    // Its house has cracked: it holds it together with both claws.
    "rest crack": {
      pose: {
        body: { y: 14 },
        bell: { y: 12, turn: 0.07 },
        farStalk: { turn: -0.6 },
        nearStalk: { turn: 0.6 },
        ...allLegs((_, way) => ({ turn: way * -0.3, y: 10 })),
      },
      steps: 6,
    },
    idle: {
      pose: {
        // Held up like the fists of a boxer.
        frontClaw: { turn: -0.55 },
        backClaw: { turn: 0.55 },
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
        frontPincer: { turn: -0.4 },
        backPincer: { turn: 0.4 },
        ...allLegs(() => ({ y: 0 })),
      },
      steps: 50,
      ease: creep,
    },
    "strike toll": {
      pose: {
        body: { y: 14, tall: -0.12, wide: 0.06 },
        bell: { y: 10, wide: 0.07, tall: -0.08 },
        farStalk: { turn: -0.8 },
        nearStalk: { turn: 0.7 },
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
        ...allLegs((_, way) => ({ turn: way * -0.2, y: 6 })),
      },
      steps: 16,
      ease: easeOut,
    },
    // It leans back, with both claws out ahead of it.
    "windup scuttle": {
      pose: {
        all: { turn: -0.02 },
        body: { y: 4 },
        bell: { turn: -0.06, x: 4 },
        farStalk: { turn: 0.3 },
        nearStalk: { turn: 0.4 },
        frontPincer: { turn: -0.75 },
        backPincer: { turn: 0.6 },
        ...allLegs((_, way) => ({ turn: way * 0.12 })),
      },
      steps: 42,
      ease: creep,
    },
    "strike scuttle": {
      pose: {
        all: { turn: 0.02 },
        body: { x: 4 },
        bell: { turn: 0.04, x: 6 },
        farStalk: { turn: -0.4 },
        nearStalk: { turn: -0.3 },
        frontPincer: { turn: -0.5 },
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
        frontPincer: { turn: -0.3 },
        ...allLegs((_, way) => ({ turn: way * -0.42, y: 12 })),
      },
      steps: 9,
      ease: easeOut,
    },
    // Both claws go up over the bell, open, to break bits off it.
    "windup peal": {
      pose: {
        body: { y: -4 },
        bell: { tall: -0.05, y: 6 },
        farStalk: { turn: -0.25 },
        nearStalk: { turn: 0.15 },
        frontPincer: { turn: -0.7 },
        backPincer: { turn: 0.7 },
      },
      steps: 46,
      ease: creep,
    },
    "strike peal": {
      pose: {
        body: { y: 8 },
        bell: { tall: -0.1, wide: 0.06, y: 6 },
        farStalk: { turn: -0.5 },
        nearStalk: { turn: 0.5 },
      },
      steps: 3,
    },
    "rest peal": {
      pose: {
        body: { y: 8 },
        bell: { turn: -0.04, y: 4 },
        farStalk: { turn: 0.35 },
        nearStalk: { turn: 0.5 },
        frontPincer: { turn: -0.2 },
        backPincer: { turn: 0.2 },
        ...allLegs((_, way) => ({ turn: way * -0.1, y: 4 })),
      },
      steps: 16,
      ease: easeOut,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, attack, moodSteps, cracks: opened } = foe
    const front = reachOut(foe, 0)
    const back = reachOut(foe, 1)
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
    const isUp = attack === "hang" || (attack === "drop" && mood === "windup")
    /** Its rope is thrown up in the wind-up, and goes to the ceiling from then on. */
    const thrown =
      mood === "windup" && attack === "hang" ? Math.min(1, moodSteps / 26) : 1
    const toCeiling = Math.max(0, foe.y - BELL_TOP - CELL) / SCALE / HAUL_LENGTH
    const isHauling = isUp && mood !== "rest" && mood !== "idle"
    const hum =
      (attack === "echo" || attack === "shrug") && mood === "windup"
        ? Math.sin(moodSteps * 1.1) * 0.035 * Math.min(1, moodSteps / 20)
        : 0
    /** A crack is not to be seen before it is there. */
    const crackedBy = (count: number) => (opened >= count ? 0 : -1)
    const dangle = isHauling && mood === "strike" ? Math.sin(time * 0.16) : 0
    return {
      body: {
        y: isCalm ? -Math.abs(Math.sin(pace)) * 5 + breath * 2 : breath * 2,
        turn: isRunning ? Math.sin(pace * 2) * 0.025 : 0,
      },
      haul: {
        wide: isHauling ? 0 : -1,
        tall: isHauling ? toCeiling * thrown - 1 : -1,
      },
      bell: {
        turn: ringing + strain + hum + dangle * 0.03 + Math.sin(pace) * 0.02,
      },
      curl: { tall: breath * 0.02 },
      leftCrack: { wide: crackedBy(1), tall: crackedBy(1) },
      rightCrack: { wide: crackedBy(2), tall: crackedBy(2) },
      farStalk: { turn: Math.sin(time * 0.045) * 0.1 + reel },
      nearStalk: { turn: Math.sin(time * 0.051 + 1) * 0.1 - reel },
      frontArm: front.arm,
      frontHand: front.hand,
      frontClaw: front.claw,
      backArm: back.arm,
      backHand: back.hand,
      backClaw: back.claw,
      frontPincer: { turn: click(0) * 0.45 + snap - 0.12 },
      backPincer: { turn: -click(50) * 0.45 - snap + 0.12 },
      ...allLegs((i, way) => {
        const step = pace + i * 2.1 + (way > 0 ? 0 : 1)
        const isWalking = isCalm || isRunning
        return {
          turn: isWalking
            ? Math.sin(step) * (isRunning ? 0.2 : 0.1)
            : Math.sin(time * 0.16 + i) * dangle * 0.12,
          y: isWalking ? Math.min(0, Math.cos(step)) * (isRunning ? 14 : 7) : 0,
        }
      }),
    }
  },
  splinters: [SEA, GOLD, APRICOT, FOAM, BRONZE, PINK],
  pool: { colors: ["#1f8a72", "#b87a28", "#1f8a72"], width: 210 },
}
