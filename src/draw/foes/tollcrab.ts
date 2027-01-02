import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { WARNS } from "@/src/sim/foes/tollcrabBeats"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import { disc, NIGHT, NO_LEAD } from "./pieces"
import {
  type Face,
  faceOf,
  type Heat,
  heatOf,
  type Mouth,
  mouthOf,
} from "./tollcrabActs"
import { guestWindow } from "./tollcrabGuest"
import {
  BELL_AT,
  BONE,
  HAUL_LENGTH,
  moveCrab,
  SCALE,
  SHIN,
  SMEAR,
  TIED,
  THIGH,
  WINDOW_SIZE,
} from "./tollcrabMoves"
import { mirrored } from "../tallboyar/mirrored"

const BRONZE = "#d8902e"
const BRONZE_LIGHT = "#ffbf30"
const BRONZE_DEEP = "#7a3020"
const GOLD = "#f2b63a"
const VERDIGRIS = "#26a596"
const CORAL = "#ee6234"
const CORAL_LIGHT = "#ff9a3c"
const CORAL_DEEP = "#6a1448"
const PLUM = "#8c2c6a"
const PINK = "#e0709c"
const CREAM = "#fff0c4"
const LEAD = { outer: 6.5 }

/** Lines around the bell, as they are seen from a little above. */
const hoop = (y: number, half: number): number[] => [
  -half,
  y - 5,
  -half * 0.5,
  y,
  0,
  y + 2,
  half * 0.5,
  y,
  half,
  y - 5,
]

/** A small bell among leaves, engraved again and again around the great one. */
const engraved = (x: number, y: number): Stroke[] => [
  line(
    [
      x - 9,
      y + 7,
      x - 6,
      y + 3,
      x - 5,
      y - 5,
      x,
      y - 9,
      x + 5,
      y - 5,
      x + 6,
      y + 3,
      x + 9,
      y + 7,
      x,
      y + 9,
      x - 9,
      y + 7,
    ],
    2,
    {
      width: [2],
      paint: "#6a2a1c",
    },
  ),
  spot(round(x, y + 12, 2), "#6a2a1c"),
  line([x + 14, y + 8, x + 20, y - 2, x + 15, y - 8], 2.2, {
    paint: "#6a2a1c",
    strength: 0.7,
  }),
  line([x + 26, y - 8, x + 20, y - 1, x + 25, y + 8], 2.2, {
    paint: "#6a2a1c",
    strength: 0.7,
  }),
]

const bell: Glass = [
  {
    // Three great panes, that go round it as staves go round a barrel.
    points: [
      -156, 4, -134, -28, -116, -92, -96, -144, -44, -177, 0, -184, 44, -177,
      96, -144, 116, -92, 134, -28, 156, 4, 0, 10,
    ],
    colors: [BRONZE],
    light: 1.06,
    cut: alongLines(
      [-34, -190, -56, -120, -66, -60, -74, 14],
      [40, -190, 62, -120, 72, -60, 82, 14],
    ),
    inner: 3.6,
    outer: 8,
    painted: {
      deep: BRONZE_DEEP,
      high: BRONZE_LIGHT,
      round: 90,
      hatch: 0.16,
      grain: 1.5,
      strokes: [
        wash([-138, -14, -122, -80, -100, -132, -66, -162], 26, 0.35),
        wash([44, -160, 78, -128, 92, -92], 22, 0.4, "light"),
        // Rain has run down from the old green band.
        ...[-104, -78, -30, 14, 58, 96].map((x, i) =>
          wash([x, -48, x + 1, -48 + 18 + ((i * 13) % 17)], 9, 0.6, VERDIGRIS),
        ),
        ...[-139, -131].map((y) =>
          line(hoop(y, 106), 2.8, { width: [2.8], strength: 0.7 }),
        ),
        line(hoop(-135, 104), 2, { width: [2], paint: "light", strength: 0.8 }),
        ...[-96, -50, -4, 42, 88].flatMap((x) =>
          engraved(x, -104 - Math.abs(x) * 0.04),
        ),
        line([84, -140, 100, -108, 108, -84], 5, {
          paint: "#fffbe0",
          strength: 0.85,
          soft: 1.5,
        }),
      ],
    },
  },
  {
    // Rain has turned one band of it green.
    points: [-121, -78, 0, -72, 121, -78, 126, -52, 0, -45, -126, -52],
    colors: [VERDIGRIS],
    outer: 5,
    painted: {
      deep: "#12305c",
      high: "#9af4cc",
      round: 13,
      strokes: [
        // The sea that it once rang for.
        ...along([-122, -64, 0, -58, 122, -64], 15, (x, y) =>
          line(
            [
              x - 9,
              y + 5,
              x - 3,
              y - 5,
              x + 4,
              y - 4,
              x + 3,
              y + 2,
              x - 1,
              y + 1,
            ],
            2.6,
            {
              strength: 0.75,
            },
          ),
        ),
      ],
    },
  },
  {
    points: [-166, -14, 0, -7, 166, -14, 170, 9, 0, 17, -170, 9],
    colors: [GOLD],
    light: 1.1,
    ...LEAD,
    painted: {
      deep: "#8a3a2c",
      high: "#fff0a0",
      round: 12,
      strokes: [
        ...along([-160, -3, 0, 5, 160, -3], 17, (x, y) =>
          spot(round(x, y, 4.2, 5), "#7a3a24", { strength: 0.75 }),
        ),
        ...along([-160, -3, 0, 5, 160, -3], 17, (x, y) =>
          spot(round(x + 1, y - 1, 2.6, 3), "#ffe9a0", {
            strength: 0.9,
          }),
        ),
      ],
    },
  },
]

/** What an old crab wears: pits, and small shells that have settled on it. */
const pits = (
  ...at: readonly (readonly [number, number, number])[]
): Stroke[] =>
  at.flatMap(([x, y, r]) => [
    spot(round(x, y, r), "#ffd8a0", { strength: 0.85 }),
    line(ring(x, y, r), 1.6, { width: [1.6], strength: 0.7 }),
    spot(round(x, y, r * 0.35), "ink"),
  ])

const crack = (
  points: Shape["points"],
  color: string,
  light: number,
): Glass => [{ points, colors: [color], light, isSharp: true, outer: 3 }]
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
const cracks = (points: Shape["points"]) => ({
  idle: crack(points, NIGHT, 0.4),
  windup: crack(points, "#ff9a3a", 1.8),
  strike: crack(points, "#fff0a0", 1.8),
})

/** Its bell alone, once it has lost it. */
export const lostBell: Glass = [...bell, ...cracks(GREAT_CRACK).strike]

/** The rope of light that it hauls itself up by. */
const haul: Glass = Array.from({ length: 10 }, (_, i) => {
  const y = (-i * HAUL_LENGTH) / 10
  return {
    points: [-9, y, 9, y - 8, 9, y - 32, -9, y - 24],
    colors: [i % 2 ? CREAM : GOLD],
    light: 1.5,
    outer: NO_LEAD,
  }
})

/** The two bones of a leg: the upper one is round, and the lower one ends in a thorn. */
const thigh: Glass = [
  {
    points: limb([-6, 0, THIGH * 0.5, -5, THIGH + 7, 0], [13, 18, 13]),
    colors: [PLUM],
    outer: 5.5,
    painted: {
      deep: "#2c0a40",
      high: CORAL,
      strokes: [
        line([10, -16, 15, 0, 10, 15], 2.8, { strength: 0.7 }),
        line([26, -15, 44, -17, 58, -11], 3, { paint: "light", strength: 0.6 }),
      ],
    },
  },
]
const shin: Glass = [
  {
    points: [
      -8,
      -6,
      6,
      -14,
      30,
      -13,
      66,
      -9,
      SHIN,
      2,
      68,
      8,
      34,
      12,
      4,
      12,
      -8,
      6,
    ],
    colors: [CORAL, PLUM],
    cut: alongLines([54, -20, 48, 0, 54, 20]),
    inner: 3.2,
    outer: 5.5,
    painted: {
      deep: CORAL_DEEP,
      high: CORAL_LIGHT,
      strokes: [
        line([8, -12, 13, 0, 8, 10], 2.6, { strength: 0.7 }),
        line([22, -9, 44, -8], 2.6, { paint: "light", strength: 0.6 }),
      ],
    },
  },
]

/** One of the two bones of an arm. */
const arm: Glass = [
  {
    points: limb([-8, 0, BONE * 0.45, -5, BONE + 8, 0], [16, 21, 15]),
    colors: [PLUM],
    ...LEAD,
    painted: {
      deep: "#2c0a40",
      high: CORAL,
      strokes: [
        // Folds where it bends, and pits along it.
        ...[8, 20, BONE - 14].map((x) =>
          line([x, -24, x + 6, -4, x, 20], 3, { strength: 0.8 }),
        ),
        ...pits([BONE * 0.4, -4, 5], [BONE * 0.62, 5, 3.6]),
      ],
    },
  },
]

const shifted = (points: readonly number[], x: number, y: number) =>
  points.map((value, i) => value + (i % 2 ? y : x))

/** The same glass, but somewhere else. */
const moved = (x: number, y: number, glass: Glass): Glass =>
  glass.map(({ points, cut, painted, ...rest }) => ({
    ...rest,
    points: shifted(points, x, y),
    ...(painted && {
      painted: {
        ...painted,
        strokes: painted.strokes?.map((stroke) => ({
          ...stroke,
          points: shifted(stroke.points, x, y),
        })),
      },
    }),
    ...(cut && { cut: (cx: number, cy: number) => cut(cx - x, cy - y) }),
  }))

/** How much of a fire there is in a claw that is about to hit. */
type Shine = Readonly<{
  shell: string
  deep: string
  high: string
  light: number
}>
const SHINES: Readonly<Record<Heat, Shine>> = {
  idle: { shell: CORAL, deep: CORAL_DEEP, high: CORAL_LIGHT, light: 1.06 },
  warm: { shell: "#ff8a34", deep: "#b02c48", high: "#ffd060", light: 1.3 },
  hot: { shell: "#ffb83c", deep: "#e0562c", high: "#fff4a8", light: 1.6 },
}
/** The same glass, cold, warm and hot. */
const heated = (glass: (shine: Shine) => Glass): Record<Heat, Glass> => ({
  idle: glass(SHINES.idle),
  warm: glass(SHINES.warm),
  hot: glass(SHINES.hot),
})

/** The palm, and the jaw that doesn't move, about the middle of the claw. */
const claw = ({ shell, deep, high, light }: Shine): Glass =>
  moved(-50, 7, [
    ...[60, 78].map((x, i) => ({
      points: [x, 10 + i * 4, x + 8, -6 + i * 4, x + 15, 13 + i * 4],
      colors: [CREAM],
      isSharp: true,
      outer: 3,
      painted: {},
    })),
    {
      points: [
        -12, 0, 6, -28, 34, -38, 56, -20, 58, 4, 88, 14, 112, 8, 96, 32, 56, 42,
        14, 34,
      ],
      colors: [shell],
      light,
      ...LEAD,
      painted: {
        deep,
        high,
        round: 28,
        hatch: 0.16,
        strokes: [
          wash([92, 16, 110, 10], 14, 0.7, "#fff0c0"),
          ...between(
            [2, -14, -2, 6, 12, 28],
            [24, -30, 30, 0, 44, 36],
            3,
            (points) => line(points, 2.8, { strength: 0.5 }),
          ),
          ...pits([20, -6, 6], [44, 22, 4.5], [40, -16, 4], [64, 26, 3.4]),
        ],
      },
    },
  ])
const pincer = ({ shell, deep, high, light }: Shine): Glass => [
  ...[26, 44].map((x) => ({
    points: [x, 2, x + 7, 16, x + 15, 1],
    colors: [CREAM],
    isSharp: true,
    outer: 3,
    painted: {},
  })),
  {
    points: [-8, 8, -8, -18, 16, -38, 52, -36, 78, -8, 70, 6, 44, -4, 16, 8],
    colors: [shell],
    light,
    ...LEAD,
    painted: {
      deep,
      high,
      strokes: [
        wash([62, -14, 74, -2], 14, 0.7, "#fff0c0"),
        line([0, -12, 20, -28, 48, -26, 64, -12], 3, {
          paint: "light",
          strength: 0.5,
        }),
        ...pits([14, -14, 4], [32, -20, 3.4]),
      ],
    },
  },
]

/** One of its two eyes: the first is behind the other. */
const eye = (which: 0 | 1) => {
  const look = (stare: Look, isHot = false): Glass => [
    {
      // An old lid of shell, with the lamp of its eye in it.
      points: round(0, 0, 23, 23),
      colors: ["#2c1040"],
      light: 0.6,
      outer: 5,
      painted: {
        high: "#a05ac0",
        strokes: [
          line([-20, 6, -8, 19, 8, 19, 20, 6], 3, { paint: "#a05ac0" }),
        ],
      },
    },
    ...lampEye(
      {
        x: 1,
        y: 0,
        size: 14,
        color: isHot ? "#ffb020" : "#38e0a4",
        high: isHot ? "#fff6b0" : "#b8ffc0",
        inward: which === 0 ? 1 : -1,
      },
      stare,
    ),
  ]
  return {
    idle: look("calm"),
    calm: look("calm"),
    sly: look("sly"),
    tired: look("tired"),
    dazed: look("dazed"),
    shut: look("shut"),
    hurt: look("shut"),
    wide: look("wide"),
    // It means it: the lamps in there burn higher.
    angry: look("angry", true),
    glares: look("wide", true),
  } satisfies Record<Face | "idle" | "hurt", Glass>
}

const stalk: Glass = [
  {
    points: limb([0, 8, 2, -18, 0, -46], [10, 8, 9]),
    colors: [CORAL],
    outer: 5,
    painted: {
      deep: CORAL_DEEP,
      high: CORAL_LIGHT,
      strokes: [-32, -20, -8].map((y) =>
        line([-10, y, 0, y + 4, 10, y], 2.4, { strength: 0.7 }),
      ),
    },
  },
]

export const TOLLCRAB_SCALE = SCALE
/** Where the window is in its bell, if it has made that ready for a guest. */
export const WINDOW_AT = { x: -70, y: -14, size: WINDOW_SIZE }

/** A leg of two bones on each side of it, three times over. */
const legParts = (name: string, turn: (glass: Glass) => Glass) =>
  Object.fromEntries(
    // Those farthest out are nearest to whoever looks at them.
    [0, 1, 2].flatMap((i) => [
      [`${name}Shin${i}`, { glass: turn(shin) }] as const,
      [`${name}Thigh${i}`, { glass: turn(thigh) }] as const,
    ]),
  )

/** What is in there is dark, with a tongue. */
const throat = (points: readonly number[]): Shape => ({
  points,
  colors: ["#4a1048"],
  light: 0.55,
  outer: 4,
  painted: { deep: "#1a0430", high: "#a02860", round: 12 },
})
const teeth = (
  at: readonly (readonly [x: number, y: number, long: number])[],
): Glass =>
  at.map(([x, y, long]) => ({
    points: [x - 7, y, x + 7, y, x + 1, y + long],
    colors: [CREAM],
    isSharp: true,
    light: 1.15,
    outer: 2.4,
    painted: {},
  }))

const mouths: Readonly<Record<Mouth, Glass>> & Readonly<{ idle: Glass }> = {
  idle: [
    {
      points: [-34, -6, 0, 2, 36, -8, 30, 6, 0, 13, -28, 6],
      colors: ["#5a1450"],
      light: 0.5,
      outer: 4,
      painted: {},
    },
  ],
  shut: [
    {
      points: [-34, -6, 0, 2, 36, -8, 30, 6, 0, 13, -28, 6],
      colors: ["#5a1450"],
      light: 0.5,
      outer: 4,
      painted: {},
    },
  ],
  grits: [
    {
      points: [-40, -12, 0, -5, 42, -15, 36, 13, 0, 21, -33, 12],
      colors: [CREAM],
      light: 1.1,
      outer: 4,
      inner: 2.2,
      cut: (x, y) =>
        Math.floor((x + (y < 4 ? 44 : 37)) / 14) + (y < 4 ? 0 : 20),
      painted: { deep: "#a0607a" },
    },
  ],
  oh: [throat(ellipse(4, 2, 17, 19, 12))],
  gapes: [
    throat([-44, -20, 0, -12, 48, -24, 46, 14, 26, 40, -18, 42, -42, 18]),
    disc(4, 28, 21, 11, "#ff6a7a", { outer: 2.4, painted: {} }),
    ...teeth([
      [-26, -15, 17],
      [-4, -11, 14],
      [20, -14, 18],
      [18, 38, -13],
      [-16, 40, -14],
    ]),
  ],
  pants: [
    throat([-38, -16, 0, -11, 42, -18, 38, 14, 0, 24, -33, 14]),
    // Its tongue hangs out of it.
    {
      points: [-15, 2, 18, 0, 26, 28, 24, 56, 8, 66, -10, 57, -16, 28],
      colors: ["#ff7a8c"],
      light: 1.25,
      outer: 4,
      painted: {
        deep: "#c0305c",
        high: "#ffc0c0",
        round: 12,
        strokes: [line([2, 8, 6, 30, 6, 50], 3, { strength: 0.5 })],
      },
    },
  ],
}

/** Where something has just been: a streak of its own glass, from there to here. */
const streak = (colors: readonly string[], half: number): Glass => [
  {
    points: [
      -half * 0.4,
      -half * 0.8,
      14,
      -half,
      60,
      -half * 0.62,
      SMEAR,
      -4,
      SMEAR * 0.72,
      half * 0.2,
      SMEAR * 0.86,
      half * 0.52,
      14,
      half,
      -half * 0.4,
      half * 0.8,
    ],
    colors,
    light: 1.25,
    isSharp: true,
    cut: (_, y) => (y < -half * 0.3 ? 0 : y < half * 0.35 ? 1 : 2),
    inner: 2.4,
    outer: 3,
    painted: {},
  },
]

/** A light that swells in what is about to hit. */
const ember = (wide: number, tall: number): Glass => [
  {
    points: ellipse(0, 0, wide, tall, 18),
    colors: ["#ffb84a"],
    light: 1.7,
    outer: NO_LEAD,
    painted: { deep: "#ff8a2a", high: "#fff4b8", round: wide * 0.9 },
  },
]

/** All that it has a pose for: what it does then is in `tollcrabActs.ts`. */
const MOODS = ["idle", "windup", "strike", "rest"] as const
const ATTACKS = Object.keys(WARNS)
const poses = Object.fromEntries(
  [
    ...MOODS,
    ...ATTACKS.flatMap((one) => [`windup ${one}`, `strike ${one}`]),
    "rest tired",
    "rest stars",
    "rest crack",
    "rest hang",
    "rest clapper",
  ].map((name) => [name, { pose: {} }]),
)

/** Its clapper as it whirls that on its chain. The one that flies looks the same. */
const mace: Glass = [
  {
    points: ellipse(0, 0, 40, 38, 16),
    colors: ["#f0603c"],
    light: 1.25,
    outer: 6,
    painted: {
      deep: "#8a1c3c",
      high: "#ffd08a",
      round: 26,
      strokes: [
        line([-6, -34, 4, 0, -6, 34], 5),
        line([14, -16, 21, -8, 19, 2], 3),
        spot([-24, -14, -16, -23, -9, -21, -17, -11], "#fff3c8"),
      ],
    },
  },
]
const links: Glass = [14, 38, 62, 86].map((x) => ({
  points: ellipse(x, 0, 13, 7),
  colors: ["#d8902c"],
  outer: 4,
}))

/** An old crab that lives in a cracked bell, and tolls it for whoever comes. */
export const tollcrab: FoeGlass = {
  scale: SCALE,
  scatters: 2.4,
  trick: ["clapper"],
  guards: ["bell", "crown", "frontClaw", "backClaw"],
  // It is too heavy to be squashed much, and its claws are where they hit.
  gives: 0.2,
  // Its whole body tells what it is about to do.
  parts: {
    bellSmear: { glass: streak([BRONZE_LIGHT, GOLD, BRONZE], 84), light: GOLD },
    ...legParts("back", mirrored),
    ...legParts("front", (glass) => glass),
    body: {},
    // What nobody is to see: its soft back, curled up in the bell.
    curl: {
      on: "body",
      at: [0, -14],
      glass: [
        {
          points: [
            -96, 10, -100, -40, -78, -96, -20, -122, 42, -114, 88, -72, 98, -20,
            94, 10,
          ],
          colors: [PINK],
          // It is rolled up from right to left, ring by ring.
          cut: alongLines(
            [-58, -130, -70, -70, -56, 20],
            [-8, -134, -22, -66, -6, 20],
            [44, -130, 34, -58, 46, 20],
          ),
          inner: 3.4,
          ...LEAD,
          painted: {
            deep: "#6a1c70",
            high: "#ffb4b0",
            round: 44,
            hatch: 0.12,
            strokes: [
              // It is soft: each ring folds over the next.
              ...[-64, -15, 39].map((x) =>
                wash([x - 8, -110, x - 14, -56, x - 6, 8], 15, 0.3),
              ),
              ...[-86, -40, 12, 66].flatMap((x) => [
                line([x, -80, x - 4, -62, x + 3, -46], 2.4, { strength: 0.45 }),
                spot(round(x + 8, -34, 5, 4), "#ffe6d6", {
                  strength: 0.6,
                }),
              ]),
              wash([-60, -92, -10, -108, 36, -100, 66, -74], 14, 0.4, "light"),
            ],
          },
        },
      ],
    },
    bell: { on: "body", at: [0, BELL_AT] },
    ember: {
      on: "bell",
      at: [0, 4],
      isBehind: true,
      glass: ember(146, 32),
      light: "#ffa83a",
    },
    clapper: {
      on: "bell",
      at: [-34, -20],
      isBehind: true,
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [-5, 0, 5, 0, 6, 34, -6, 34],
          colors: [GOLD],
          isSharp: true,
        },
        disc(0, 42, 19, 18, CORAL, { light: 1.1, painted: {} }),
      ],
    },
    inside: {
      on: "bell",
      isBehind: true,
      wears: ({ mood }) => (mood === "windup" ? "lit" : "idle"),
      looks: {
        idle: [
          {
            points: ellipse(0, 0, 156, 20),
            colors: ["#3a1c60"],
            light: 0.5,
            cut: (x) => Math.floor((x + 160) / 64),
          },
        ],
        lit: [
          {
            points: ellipse(0, 0, 156, 24),
            colors: ["#ff9a3a", "#ff7a24"],
            light: 1.5,
            cut: (x) => Math.floor((x + 160) / 64),
          },
        ],
      },
    },
    haul: { on: "bell", at: [0, -TIED], glass: haul, light: GOLD },
    crown: {
      on: "bell",
      at: [0, -176],
      hops: 0.5,
      late: 0.1,
      glass: [
        {
          points: [
            -26, 8, -32, -18, -18, -42, 0, -49, 18, -42, 32, -18, 26, 8, 12, 8,
            16, -16, 9, -28, 0, -31, -9, -28, -16, -16, -12, 8,
          ],
          colors: [GOLD],
          ...LEAD,
          painted: {
            deep: "#8a3a2c",
            high: "#fff0a0",
            strokes: [
              line(
                [-22, 2, -25, -18, -14, -36, 0, -41, 14, -36, 25, -18, 22, 2],
                2,
                {
                  strength: 0.6,
                },
              ),
            ],
          },
        },
      ],
    },
    // The rope that it was once rung by.
    rope: {
      on: "crown",
      at: [0, -34],
      late: 0.35,
      bends: [3.1, 2.4, 1.9, 1.7, 1.6, 1.6],
      glass: [
        {
          points: [
            0, -7, 40, -8, 90, -8, 140, -8, 150, -14, 182, -16, 172, -6, 190, 0,
            172, 6, 182, 16, 150, 14, 140, 8, 90, 8, 40, 8, 0, 7,
          ],
          colors: ["#e8c890"],
          isSharp: true,
          outer: 5,
          painted: {
            deep: "#6a3a5a",
            high: "#fff6d8",
            strokes: [
              // It is twisted, and its end is frayed.
              ...Array.from({ length: 12 }, (_, i) => i * 12 + 2).map((x) =>
                line([x, 8, x + 5, 0, x + 13, -8], 2.6, { strength: 0.75 }),
              ),
              ...[-10, -4, 3, 9].map((y) =>
                line([150, y * 0.6, 178, y], 2, { strength: 0.7 }),
              ),
              line([146, -12, 148, 0, 146, 12], 8, { paint: VERDIGRIS }),
            ],
          },
        },
      ],
    },
    dome: { on: "bell", glass: bell },
    crack: { on: "bell", looks: cracks(GREAT_CRACK) },
    leftCrack: { on: "bell", looks: cracks(LEFT_CRACK) },
    rightCrack: { on: "bell", looks: cracks(RIGHT_CRACK) },
    window: {
      on: "bell",
      at: [WINDOW_AT.x, WINDOW_AT.y],
      glass: guestWindow,
      light: "#ffd45a",
    },
    backArm: { glass: mirrored(arm) },
    backHand: { glass: mirrored(arm) },
    backSmear: { glass: streak([CORAL_LIGHT, CORAL, PLUM], 50), light: CORAL },
    backClaw: {
      looks: heated((one) => mirrored(claw(one))),
      wears: heatOf("back"),
    },
    backPincer: {
      on: "backClaw",
      at: [18, -11],
      isBehind: true,
      looks: heated((one) => mirrored(pincer(one))),
      wears: heatOf("back"),
    },
    shell: {
      on: "body",
      glass: [
        {
          points: [
            -148, -4, -122, -30, -56, -40, 0, -43, 56, -40, 122, -30, 148, -4,
            116, 28, 50, 40, -50, 40, -116, 28,
          ],
          colors: [CORAL],
          light: 1.04,
          cut: alongLines([-14, -60, -30, -10, -10, 50]),
          inner: 3.6,
          outer: 7.5,
          painted: {
            deep: CORAL_DEEP,
            high: CORAL_LIGHT,
            round: 34,
            hatch: 0.16,
            strokes: [
              // The rings of its years.
              ...between(
                [-140, -4, -80, -30, -22, -34],
                [-116, 22, -76, 28, -18, 30],
                5,
                (points) =>
                  line(points, 2.6, { paint: "#7a1a4c", strength: 0.65 }),
              ),
              ...pits([-104, -8, 6], [-78, 8, 8], [-52, -14, 5], [-50, 18, 4]),
              // Wrinkles round its mouth, and whiskers.
              line([22, 4, 30, 14, 34, 28], 3, { strength: 0.7 }),
              line([124, -4, 122, 8, 112, 18], 3, { strength: 0.6 }),
            ],
          },
        },
      ],
    },
    mouth: {
      on: "body",
      at: [62, 14],
      looks: mouths,
      wears: mouthOf,
    },
    farStalk: { on: "body", at: [22, -24], late: 0.45, glass: stalk },
    farEye: {
      on: "farStalk",
      at: [0, -56],
      blinks: true,
      looks: eye(0),
      wears: faceOf,
    },
    nearStalk: { on: "body", at: [72, -22], late: 0.45, glass: stalk },
    nearEye: {
      on: "nearStalk",
      at: [0, -56],
      blinks: true,
      looks: eye(1),
      wears: faceOf,
    },
    frontArm: { glass: arm },
    frontHand: { glass: arm },
    frontSmear: { glass: streak([CORAL_LIGHT, CORAL, PLUM], 50), light: CORAL },
    chain: { glass: links },
    mace: { glass: mace },
    tug: { glass: haul, light: GOLD },
    frontClaw: { looks: heated(claw), wears: heatOf("front") },
    frontPincer: {
      on: "frontClaw",
      at: [-18, -11],
      isBehind: true,
      looks: heated(pincer),
      wears: heatOf("front"),
    },
  },
  poses,
  stirs: moveCrab,
  takes: LORDLY,
  winces: true,
  glow: { color: "#b8702a", floor: "#ffb04a" },
  splinters: [BRONZE, GOLD, CORAL, VERDIGRIS, BRONZE_LIGHT, PLUM],
}
