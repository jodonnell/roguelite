import {
  along,
  alongLines,
  between,
  line,
  ring,
  spot,
  type Stroke,
  turnedOver,
  wash,
} from "../glass/brush"
import { fan } from "../glass/cuts"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, NIGHT } from "./pieces"

const BRONZE = "#d8902e"
const BRONZE_LIGHT = "#ffbf30"
const BRONZE_DEEP = "#7a3020"
const GOLD = "#f2b63a"
const VERDIGRIS = "#26a596"
const CORAL = "#ee6234"
const CORAL_LIGHT = "#ff9a3c"
const CORAL_DEEP = "#6a1448"
const PLUM = "#8c2c6a"
const PINK = "#f088a8"
const CREAM = "#fff0c4"
const LEAD = { outer: 6.5 }

/** The same from the other side. */
const mirrored = (glass: Glass): Glass =>
  glass.map(({ points, cut, painted, ...rest }) => ({
    ...rest,
    points: points.map((value, i) => (i % 2 ? value : -value)),
    ...(cut && { cut: (x: number, y: number) => cut(-x, y) }),
    ...(painted && {
      painted: { ...painted, strokes: turnedOver(painted.strokes) },
    }),
  }))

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
  spot(ring(x, y + 12, 2).slice(0, 24), "#6a2a1c"),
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
          spot(ring(x, y, 4.2, 5).slice(0, 24), "#7a3a24", { strength: 0.75 }),
        ),
        ...along([-160, -3, 0, 5, 160, -3], 17, (x, y) =>
          spot(ring(x + 1, y - 1, 2.6, 3).slice(0, 24), "#ffe9a0", {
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
    spot(ring(x, y, r).slice(0, 24), "#ffd8a0", { strength: 0.85 }),
    line(ring(x, y, r), 1.6, { width: [1.6], strength: 0.7 }),
    spot(ring(x, y, r * 0.35).slice(0, 24), "ink"),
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

const leg: Glass = [
  {
    points: [
      -4, -10, 22, -30, 42, -24, 50, 14, 58, 50, 44, 50, 34, 18, 26, -4, 6, 12,
    ],
    colors: [PLUM],
    ...LEAD,
    painted: {
      deep: "#2c0a40",
      high: CORAL,
      strokes: [
        line([30, 2, 40, 4, 50, -1], 2.6, { strength: 0.8 }),
        line([40, 12, 47, 32, 51, 46], 2.2, { paint: "light", strength: 0.6 }),
      ],
    },
  },
]

const arm: Glass = [
  {
    points: limb([-6, 0, 24, -4, 54, 0], [14, 17, 14]),
    colors: [PLUM],
    ...LEAD,
    painted: {
      deep: "#2c0a40",
      high: CORAL,
      strokes: [10, 28].map((x) =>
        line([x, -20, x + 6, -4, x, 16], 3, { strength: 0.8 }),
      ),
    },
  },
]

/** The palm, and the jaw that doesn't move. */
const claw: Glass = [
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
    colors: [CORAL],
    light: 1.06,
    ...LEAD,
    painted: {
      deep: CORAL_DEEP,
      high: CORAL_LIGHT,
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
]
const pincer: Glass = [
  ...[26, 44].map((x) => ({
    points: [x, 2, x + 7, 16, x + 15, 1],
    colors: [CREAM],
    isSharp: true,
    outer: 3,
    painted: {},
  })),
  {
    points: [-8, 8, -8, -18, 16, -38, 52, -36, 78, -8, 70, 6, 44, -4, 16, 8],
    colors: [CORAL],
    light: 1.06,
    ...LEAD,
    painted: {
      deep: CORAL_DEEP,
      high: CORAL_LIGHT,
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
  const look = (stare: Look, pupil?: string): Glass => [
    {
      // An old lid of shell, with the lamp of its eye in it.
      points: ring(0, 0, 23, 23).slice(0, 24),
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
        color: "#38e0a4",
        high: "#b8ffc0",
        inward: which === 0 ? 1 : -1,
        pupil,
      },
      stare,
    ),
  ]
  const rage = "#e81c10"
  return {
    idle: look("calm"),
    windup: look("angry", rage),
    "windup toll": look("wide", rage),
    strike: look("angry", rage),
    rest: look("tired"),
    "rest scuttle": look("dazed"),
  }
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
        {
          points: [
            -96, 10, -100, -40, -78, -96, -20, -122, 42, -114, 88, -72, 98, -20,
            94, 10,
          ],
          colors: [PINK],
          cut: fan(14, -52, 7, [30]),
          light: 1.05,
          ...LEAD,
          painted: { deep: "#7a2470", high: "#ffe0d0", round: 40 },
        },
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
      looks: {
        idle: [
          {
            points: ellipse(0, 0, 156, 20),
            colors: ["#3a1c60"],
            light: 0.5,
            cut: (x) => Math.floor((x + 160) / 64),
          },
        ],
        "windup toll": [
          {
            points: ellipse(0, 0, 156, 24),
            colors: ["#ff9a3a", "#ff7a24"],
            light: 1.5,
            cut: (x) => Math.floor((x + 160) / 64),
          },
        ],
      },
    },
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
      at: [76, 16],
      looks: {
        idle: [
          {
            points: [-34, -6, 0, 2, 36, -8, 30, 6, 0, 13, -28, 6],
            colors: ["#5a1450"],
            light: 0.5,
            outer: 4,
            painted: {},
          },
        ],
        windup: [
          {
            points: [-36, -10, 0, -4, 38, -12, 32, 10, 0, 17, -30, 10],
            colors: [CREAM],
            light: 1.1,
            outer: 4,
            inner: 2.2,
            cut: (x, y) =>
              Math.floor((x + (y < 3 ? 40 : 34)) / 14) + (y < 3 ? 0 : 20),
            painted: { deep: "#a0607a" },
          },
        ],
        strike: [
          {
            points: [-36, -14, 0, -10, 38, -16, 34, 12, 0, 24, -30, 14],
            colors: ["#5a1450"],
            light: 0.5,
            outer: 4,
            painted: {},
          },
          disc(4, 12, 18, 7, "#ff6a7a", { outer: 2 }),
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
        // It looks past its claw.
        farStalk: { turn: -0.42 },
        nearStalk: { turn: -0.3 },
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
  glow: { color: "#b8702a", floor: "#ffb04a" },
  splinters: [BRONZE, GOLD, CORAL, VERDIGRIS, BRONZE_LIGHT, PLUM],
}
