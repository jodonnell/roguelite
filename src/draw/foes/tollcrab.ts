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
import { creep, easeOut } from "../pose"
import type { Foe } from "@/src/sim/foes/foe"
import { clawsOf } from "@/src/sim/foes/tollcrabClaws"
import { CELL } from "@/src/sim/grid"
import type { FoeGlass } from "./figure"
import { disc, NIGHT, NO_LEAD } from "./pieces"
import { FETCHING, guestWindow, THROWING, THROWN } from "./tollcrabGuest"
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
const HAUL_LENGTH = 300
const haul: Glass = Array.from({ length: 10 }, (_, i) => {
  const y = (-i * HAUL_LENGTH) / 10
  return {
    points: [-9, y, 9, y - 8, 9, y - 32, -9, y - 24],
    colors: [i % 2 ? CREAM : GOLD],
    light: 1.5,
    outer: NO_LEAD,
  }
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

/** One of the two bones of an arm. */
const BONE = 118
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

/** The palm, and the jaw that doesn't move, about the middle of the claw. */
const claw: Glass = moved(-50, 7, [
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
])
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
    "windup hang": look("wide", rage),
    "windup drop": look("wide", rage),
    "windup guest": look("sly", rage),
    "strike guest": look("wide"),
    "windup fetch": look("wide"),
    "strike fetch": look("wide"),
    "rest guest": look("dazed"),
    "strike drop": look("wide", rage),
    "strike clapper": look("wide"),
    "strike clapperAgain": look("wide"),
    strike: look("angry", rage),
    rest: look("tired"),
    "rest scuttle": look("dazed"),
    "rest drop": look("dazed"),
    "rest crack": look("dazed"),
    "rest rebound": look("dazed"),
    "rest toll": look("dazed"),
    "rest hang": look("dazed"),
    "rest clapper": look("dazed"),
    "rest clapperAgain": look("dazed"),
    "rest trip": look("dazed"),
    "rest stars": look("dazed"),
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

const SCALE = 0.57
export const TOLLCRAB_SCALE = SCALE
/** Where the window is in its bell, if it has made that ready for a guest. */
export const WINDOW_AT = { x: -70, y: -14, size: 1.35 }
const RUNS: readonly string[] = [
  "scuttle",
  "rebound",
  "nip",
  "nipAgain",
  "fetch",
]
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

/** Not there, as something has become of it. */
const GONE = { wide: -1, tall: -1 }

/** It leans back, with both claws out ahead of it. */
const COCKED = {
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
  steps: 30,
  ease: creep,
}
const RUNNING = {
  pose: {
    all: { turn: 0.02 },
    body: { x: 4 },
    bell: { turn: 0.04, x: 6 },
    farStalk: { turn: -0.4 },
    nearStalk: { turn: -0.3 },
    frontPincer: { turn: -0.5 },
  },
  steps: 5,
}
/** It leans back with the clapper in its claw. */
const LEANING_BACK = {
  pose: {
    body: { y: 6, turn: -0.06 },
    bell: { y: -14, turn: -0.1, tall: -0.06 },
    clapper: GONE,
    farStalk: { turn: 0.4 },
    nearStalk: { turn: 0.6 },
    frontPincer: { turn: -0.3 },
  },
  steps: 40,
  ease: creep,
} as const
/** It looks after it, with an open claw to catch it. */
const LOOKING_AFTER = {
  pose: {
    body: { y: 6 },
    bell: { y: -4, turn: 0.05 },
    clapper: GONE,
    farStalk: { turn: 0.1 },
    nearStalk: { turn: 0.3 },
    frontPincer: { turn: -0.2 },
  },
  steps: 5,
} as const

/** It has come to grief, and doesn't know which way is up. */
const DIZZY = {
  pose: {
    body: { y: 18, turn: 0.07 },
    bell: { y: -50, x: -22, turn: -0.3, tall: -0.05 },
    curl: { tall: 0.16 },
    farStalk: { turn: -0.75 },
    nearStalk: { turn: 1.05 },
    frontPincer: { turn: -0.75 },
    backPincer: { turn: 0.75 },
    ...allLegs((_, way) => ({ turn: way * -0.35, y: 10 })),
  },
  steps: 8,
  ease: easeOut,
}
/** It has run out of breath: all of it sags to the floor, and only its sides still go. */
const TIRED = {
  pose: {
    body: { y: 26, tall: -0.16, wide: 0.08 },
    bell: { y: -34, x: -26, turn: -0.24 },
    curl: { tall: 0.12 },
    farStalk: { turn: -1.15 },
    nearStalk: { turn: 1.35 },
    frontPincer: { turn: -0.5 },
    backPincer: { turn: 0.5 },
    ...allLegs((_, way) => ({ turn: way * -0.75, y: 18 })),
  },
  steps: 10,
  ease: easeOut,
}
/** It sits down on its legs like a spring, and then they let go. */
const CROUCHED = {
  pose: {
    body: { y: 22, tall: -0.12, wide: 0.05 },
    farStalk: { turn: -0.3 },
    nearStalk: { turn: -0.1 },
    ...allLegs((_, way) => ({ turn: way * -0.4, y: 14 })),
  },
  steps: 22,
  ease: creep,
}
const LEAPING = {
  pose: {
    body: { y: -8, tall: 0.05 },
    farStalk: { turn: 0.5 },
    nearStalk: { turn: 0.8 },
    frontPincer: { turn: 0 },
    backPincer: { turn: 0 },
    ...allLegs((i, way) => ({ turn: way * (0.35 - i * 0.1), y: -10 })),
  },
  steps: 4,
}

/** The top of its bell is so far over its feet, in the room. */
const BELL_TOP = 178

const SHUT_MOUTH: Glass = [
  {
    points: [-34, -6, 0, 2, 36, -8, 30, 6, 0, 13, -28, 6],
    colors: ["#5a1450"],
    light: 0.5,
    outer: 4,
    painted: {},
  },
]

/** An old crab that lives in a cracked bell, and tolls it for whoever comes. */
export const tollcrab: FoeGlass = {
  scale: SCALE,
  scatters: 2.4,
  trick: ["clapper"],
  guards: ["bell", "crown", "frontClaw", "backClaw"],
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
    haul: { on: "bell", at: [0, -212], glass: haul, light: GOLD },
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
        // Its tongue is out only while it lies open.
        "rest crack": SHUT_MOUTH,
        idle: SHUT_MOUTH,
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
        rest: [
          {
            points: [-36, -14, 0, -10, 38, -16, 34, 10, 0, 18, -30, 12],
            colors: ["#5a1450"],
            light: 0.5,
            outer: 4,
            painted: {},
          },
          // Its tongue hangs out of it.
          {
            points: [-14, 2, 16, 0, 22, 26, 20, 50, 6, 58, -9, 50, -14, 26],
            colors: ["#ff7a8c"],
            light: 1.25,
            outer: 4,
            painted: { deep: "#c0305c", high: "#ffc0c0", round: 12 },
          },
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
    "windup clapper": LEANING_BACK,
    // It has caught it, and takes aim again.
    "windup clapperAgain": { ...LEANING_BACK, steps: 22 },
    "strike clapper": LOOKING_AFTER,
    "strike clapperAgain": LOOKING_AFTER,
    "rest clapper": DIZZY,
    "rest clapperAgain": DIZZY,
    "rest toll": DIZZY,
    "rest hang": DIZZY,
    "rest rebound": DIZZY,
    "rest tired": TIRED,
    // Over it goes, with its legs in the air, and its soft pink back for all to see.
    "rest trip": {
      pose: {
        body: { y: 4, turn: -0.1, tall: -0.1 },
        bell: { y: -2, turn: -0.2, x: -20 },
        curl: { tall: 0.15 },
        farStalk: { turn: -0.7 },
        nearStalk: { turn: 0.9 },
        frontPincer: { turn: -0.8 },
        backPincer: { turn: 0.2 },
        ...allLegs((i, way) => ({ turn: way * (-2.3 - i * 0.15), y: 4 })),
      },
      steps: 6,
      ease: easeOut,
    },
    "rest stars": {
      pose: {
        body: { y: 16, tall: -0.14, wide: 0.06 },
        farStalk: { turn: -0.8 },
        nearStalk: { turn: 0.9 },
        frontPincer: { turn: -0.8 },
        backPincer: { turn: 0.8 },
        ...allLegs((_, way) => ({ turn: way * -0.5, y: 14 })),
      },
      steps: 4,
    },
    "windup nip": COCKED,
    "windup nipAgain": COCKED,
    "strike nip": RUNNING,
    "strike nipAgain": RUNNING,
    "windup pounce": CROUCHED,
    "windup pounceAgain": CROUCHED,
    "strike pounce": LEAPING,
    "strike pounceAgain": LEAPING,
    // It hangs from the rope of its own house, and hauls.
    "windup pull": {
      pose: {
        body: { y: 10, turn: -0.12 },
        farStalk: { turn: -0.2 },
        nearStalk: { turn: 0.1 },
        ...allLegs((_, way) => ({ turn: way * 0.2 })),
      },
      steps: 38,
      ease: creep,
    },
    "strike pull": {
      pose: {
        body: { y: -4, turn: 0.1 },
        farStalk: { turn: 0.3 },
        nearStalk: { turn: 0.5 },
        frontPincer: { turn: -0.8 },
        backPincer: { turn: 0.8 },
      },
      steps: 3,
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
        // It looks past its claws, which it holds up like the fists of a boxer.
        farStalk: { turn: -0.42 },
        nearStalk: { turn: -0.3 },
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
        bell: { y: -76, turn: -0.04, tall: -0.07 },
        clapper: { y: 6 },
        farStalk: { turn: -0.35 },
        nearStalk: { turn: -0.2 },
        frontPincer: { turn: -0.4 },
        backPincer: { turn: 0.4 },
        ...allLegs(() => ({ y: 0 })),
      },
      steps: 24,
      ease: easeOut,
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
    "windup guest": THROWING,
    "strike guest": THROWN,
    "windup fetch": THROWN,
    "strike fetch": FETCHING,
    "rest guest": DIZZY,
    "windup scuttle": COCKED,
    "windup rebound": COCKED,
    "strike scuttle": RUNNING,
    "strike rebound": RUNNING,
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
  },
  stirs({ foe, time, walked }) {
    const { mood, attack, moodSteps, cracks: opened } = foe
    const front = reachOut(foe, 0)
    const back = reachOut(foe, 1)
    const pace = walked / (mood === "strike" ? 26 : 13)
    const isTired = mood === "rest" && attack === "tired"
    /** It pants, and each breath lifts all of it. */
    const pant = isTired ? Math.sin(moodSteps * 0.36) : 0
    const breath = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    const isRunning = mood === "strike" && RUNS.includes(attack)
    /** Its claws go click, click, and then nothing for a while. */
    const click = (at: number) => {
      const when = (time + at) % 96
      return isCalm && when < 24
        ? -Math.abs(Math.sin((when * Math.PI) / 12))
        : 0
    }
    const snap =
      isRunning || (mood === "windup" && RUNS.includes(attack))
        ? Math.abs(Math.sin(moodSteps * 0.4)) * 0.5
        : 0
    /** The bell still rings for a while after a blow on it. */
    const ringing =
      mood === "strike" || mood === "rest"
        ? Math.sin(moodSteps * 0.85) * 0.05 * Math.exp(-moodSteps / 16)
        : 0
    const strain = mood === "windup" ? Math.sin(time * 1.3) * 0.012 : 0
    const reel = mood === "rest" && !isTired ? Math.sin(time * 0.12) * 0.14 : 0
    const isUp = attack === "hang" || (attack === "drop" && mood === "windup")
    /** Its rope is thrown up in the wind-up, and goes to the ceiling from then on. */
    const thrown =
      mood === "windup" && attack === "hang" ? Math.min(1, moodSteps / 26) : 1
    const toCeiling = Math.max(0, foe.y - BELL_TOP - CELL) / SCALE / HAUL_LENGTH
    const isHauling = isUp && mood !== "rest" && mood !== "idle"
    /** A crack is not to be seen before it is there. */
    const crackedBy = (count: number) => (opened >= count ? 0 : -1)
    const dangle = isHauling && mood === "strike" ? Math.sin(time * 0.16) : 0
    return {
      body: {
        y: isCalm
          ? -Math.abs(Math.sin(pace)) * 5 + breath * 2
          : breath * 2 - pant * 5,
        tall: pant * 0.08,
        wide: pant * -0.03,
        turn: isRunning ? Math.sin(pace * 2) * 0.025 : 0,
      },
      haul: {
        wide: isHauling ? 0 : -1,
        tall: isHauling ? toCeiling * thrown - 1 : -1,
      },
      bell: {
        // Its last crack leaves it with nothing on.
        ...(opened > 1 || foe.mind?.isOut ? GONE : {}),
        turn:
          ringing +
          strain +
          dangle * 0.03 +
          Math.sin(pace) * 0.02 +
          pant * 0.03,
      },
      window:
        foe.mind?.idea === "guest"
          ? { wide: WINDOW_AT.size - 1, tall: WINDOW_AT.size - 1 }
          : GONE,
      curl: { tall: breath * 0.02 + pant * 0.1 },
      leftCrack: { wide: crackedBy(1), tall: crackedBy(1) },
      rightCrack: { wide: crackedBy(1), tall: crackedBy(1) },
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
  glow: { color: "#b8702a", floor: "#ffb04a" },
  splinters: [BRONZE, GOLD, CORAL, VERDIGRIS, BRONZE_LIGHT, PLUM],
}
