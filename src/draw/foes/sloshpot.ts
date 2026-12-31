import { ASK } from "@/src/sim/foes/ask"
import { line, ring, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, NO_LEAD } from "./pieces"

const BLUE = "#2f8ec4"
const BLUE_HIGH = "#b8f4f0"
const BLUE_DEEP = "#1c2a7a"
const INK = "#6a2ed0"
const INK_HIGH = "#c890ff"
const INK_DEEP = "#280c6a"
const QUILL = "#f8e2b0"
const NIGHT = "#140a34"
const BRASS = "#e8a43a"

const glass = { deep: BLUE_DEEP, high: BLUE_HIGH }
const ink = { deep: INK_DEEP, high: INK_HIGH }

const brass = { deep: "#7a2a4c", high: "#fff0a0" }

/** Paws of brass, as old pots have, with three toes. */
const foot: Glass = [
  {
    points: [-15, 1, -17, -10, -8, -19, 8, -17, 22, -11, 27, 0, 14, 4, 4, 2],
    colors: [BRASS],
    outer: 5,
    painted: {
      ...brass,
      round: 8,
      strokes: [
        line([10, -11, 13, 0], 2.6, { strength: 0.8 }),
        line([19, -8, 21, 0], 2.4, { strength: 0.8 }),
      ],
    },
  },
]

/** A feather that lies along the x axis, with its barbs on both sides. */
const plume: Glass = [
  {
    points: [
      -5, -4, 8, -6, 16, -14, 30, -18, 45, -15, 57, -7, 62, 3, 52, 6, 47, 13,
      41, 8, 32, 15, 26, 10, 18, 12, 12, 6, -5, 4,
    ],
    colors: [QUILL],
    outer: 5,
    painted: {
      deep: "#b0587a",
      high: "#fffbe6",
      round: 11,
      grain: 0,
      strokes: [
        line([-4, 0, 18, 0, 42, -3, 59, 2], 3.2, { paint: "#8a4a6a" }),
        ...[18, 29, 40].flatMap((x) => [
          line([x, -1, x + 7, -10], 2.2, { paint: "#a8587a", strength: 0.7 }),
          line([x - 2, 1, x + 5, 8], 2.2, { paint: "#a8587a", strength: 0.7 }),
        ]),
        wash([44, -5, 59, 1], 12, 0.5, "#8a4ae0"),
      ],
    },
  },
]

/** Drops that have run over its rim, and never quite fall. */
const runs: Glass = [
  {
    points: [
      -38, -7, -18, -9, 6, -8, 28, -7, 30, 1, 24, 7, 17, 3, 8, 1, 3, 9, 2, 20,
      -4, 25, -10, 19, -10, 7, -16, 1, -28, 3, -38, 1,
    ],
    colors: [INK],
    light: 1.15,
    outer: 3.4,
    painted: {
      ...ink,
      round: 9,
      strokes: [line([-6, 5, -6, 18], 3, { paint: "#e8ccff", strength: 0.8 })],
    },
  },
]

const eyesIn = (look: Look, pupil?: string): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        x: 17 - inward * 16,
        y: -62,
        size: 10,
        color: "#ffc23a",
        high: "#fff8c0",
        inward,
        dark: NIGHT,
        pupil,
      },
      look,
    ),
  )

/** A full pot of ink that is easily upset, and never keeps its lid on. */
export const sloshpot: FoeGlass = {
  scale: 0.6,
  trick: ["ink", "blob"],
  parts: {
    farFoot: { at: [-22, 0], glass: foot },
    nearFoot: { at: [18, 0], glass: foot },
    pot: { at: [0, -10], hops: 0.3 },
    // It leans back in its pot, and tells where the next blot goes.
    quill: {
      on: "pot",
      at: [-1, -79],
      isBehind: true,
      late: 0.5,
      bends: [-2.05, -2.45, -2.95, -3.45],
      glass: plume,
    },
    lid: {
      on: "pot",
      at: [-38, -91],
      late: 0.12,
      hops: 0.3,
      glass: [
        {
          points: [
            -5, 5, -3, -5, 14, -14, 32, -18, 33, -25, 39, -30, 46, -25, 47, -18,
            64, -13, 81, -4, 83, 5, 38, 3,
          ],
          colors: [BRASS],
          light: 1.1,
          outer: 5.4,
          painted: {
            ...brass,
            round: 10,
            strokes: [
              line([4, -1, 38, -8, 74, -1], 3, { strength: 0.7 }),
              wash([14, -8, 38, -13, 60, -9], 6, 0.5, "light"),
            ],
          },
        },
      ],
    },
    blob: {
      on: "pot",
      at: [0, -88],
      late: 0.25,
      glass: [
        {
          points: [
            -32, 6, -40, -16, -24, -40, -4, -34, 10, -50, 32, -34, 42, -12, 32,
            6,
          ],
          colors: [INK],
          light: 1.1,
          outer: 6,
          painted: {
            ...ink,
            round: 20,
            strokes: [spot(ring(20, -28, 5, 7).slice(0, 24), "#f0dcff")],
          },
        },
      ],
    },
    glass: {
      on: "pot",
      glass: [
        {
          points: [
            -32, -80, -47, -62, -59, -38, -56, -14, -36, 2, 2, 6, 40, 1, 57,
            -16, 59, -38, 48, -61, 31, -80,
          ],
          colors: [BLUE],
          outer: 6,
          painted: {
            ...glass,
            round: 22,
            relief: 0.8,
            hatch: 0.1,
            strokes: [
              wash([-49, -40, -42, -56, -30, -68], 9, 0.8, "#d8fff8"),
              wash([50, -20, 51, -36, 46, -50], 5, 0.5, "#8ae8ff"),
              // Marks that tell how much is left.
              ...[-52, -43, -34].map((y) =>
                line([44, y, 54, y + 1], 2.2, {
                  width: [2.2],
                  strength: 0.55,
                }),
              ),
            ],
          },
        },
      ],
    },
    ink: {
      on: "pot",
      at: [0, -23],
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [
            -52, -10, -28, -14, 0, -8, 28, -14, 52, -10, 50, 8, 37, 19, 0, 24,
            -37, 19, -50, 8,
          ],
          colors: [INK],
          light: 1.05,
          outer: 3.6,
          painted: {
            ...ink,
            round: 14,
            hatch: 0.1,
            strokes: [
              line([-44, -6, -28, -9, 0, -3, 28, -9, 44, -6], 3.6, {
                width: [2, 3.8, 2.4, 3.8, 2],
                paint: "#dcb4ff",
                strength: 0.85,
              }),
              ...[
                [-24, 8, 4],
                [-14, 16, 2.6],
                [28, 6, 3],
              ].map(([x = 0, y = 0, r = 0]) =>
                spot(ring(x, y, r).slice(0, 24), "#b07aff"),
              ),
            ],
          },
        },
      ],
    },
    rim: {
      on: "pot",
      at: [0, -82],
      glass: [
        {
          points: [
            -43, -9, 0, -11, 43, -9, 45, 0, 42, 8, 0, 10, -42, 8, -45, 0,
          ],
          colors: ["#2868b8"],
          outer: 6,
          painted: {
            ...glass,
            round: 9,
            strokes: [wash([-32, -3, 0, -5, 30, -3], 5, 0.6, "light")],
          },
        },
      ],
    },
    runs: { on: "pot", at: [-8, -76], late: 0.1, hops: 0.12, glass: runs },
    // Whoever bought it never took this off.
    label: {
      on: "pot",
      at: [-35, -62],
      late: 0.55,
      hangs: true,
      glass: [
        {
          points: [-9, 6, 0, -2, 9, 6, 11, 33, -11, 34],
          colors: [QUILL],
          isSharp: true,
          light: 1.1,
          outer: 3.6,
          painted: {
            deep: "#b0587a",
            high: "#fffbe6",
            round: 6,
            strokes: [
              spot(ring(0, 6, 2.2).slice(0, 24), "ink"),
              line([-5, 15, 0, 13, 6, 15], 2.2, { paint: "#6a2ed0" }),
              line([-5, 21, 1, 20, 6, 22], 2.2, { paint: "#6a2ed0" }),
              line([-5, 27, 3, 27], 2.2, { paint: "#6a2ed0" }),
            ],
          },
        },
      ],
    },
    face: {
      on: "pot",
      looks: {
        idle: [
          {
            points: [
              6, -42, 14, -37, 25, -38, 33, -45, 30, -35, 20, -30, 9, -33,
            ],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
        ],
        windup: [
          // Its lips are pressed together over all that ink.
          {
            points: [
              4, -40, 13, -45, 20, -41, 27, -45, 35, -40, 27, -34, 20, -36, 13,
              -34,
            ],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
        ],
        strike: [
          disc(20, -34, 14, 15, NIGHT, { light: 0.5, outer: 2.4, painted: {} }),
          disc(20, -27, 9, 7, INK, {
            light: 1.3,
            outer: NO_LEAD,
            painted: ink,
          }),
        ],
        rest: [
          {
            points: [6, -31, 18, -39, 31, -31, 29, -27, 18, -33, 9, -27],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
          // It hangs out its tongue.
          disc(25, -27, 5, 8, INK, { light: 1.2, outer: 2, painted: ink }),
        ],
        // Its mouth is a small round, as somebody blows through it.
        asleep: [
          disc(21, -35, 6, 5, NIGHT, { light: 0.5, outer: 2, painted: {} }),
        ],
      },
    },
    eyes: {
      on: "pot",
      looks: {
        idle: eyesIn("calm"),
        windup: eyesIn("angry", "#e81c10"),
        strike: eyesIn("wide", "#e81c10"),
        rest: eyesIn("tired"),
        asleep: eyesIn("shut"),
      },
    },
  },
  poses: {
    idle: { pose: { blob: { tall: -0.95, wide: -0.2 }, quill: { turn: 0 } } },
    // It swells up, and the ink with it, until its lid stands open.
    windup: {
      pose: {
        pot: { wide: 0.17, tall: -0.16, turn: -0.09 },
        blob: { tall: -0.12, wide: 0.1 },
        lid: { turn: -0.36, y: 0 },
        quill: { turn: 0.15, x: 10 },
        runs: { tall: 0.25 },
        ink: { y: -12, tall: 0.45 },
        farFoot: { x: -9 },
        nearFoot: { x: 9 },
      },
      steps: 42,
      ease: creep,
    },
    // Its quill comes over, and points to where one is running.
    "windup lead": {
      pose: {
        pot: { wide: 0.1, tall: -0.05, turn: 0.13 },
        blob: { tall: -0.12, wide: 0.05, x: 5 },
        lid: { turn: -0.62, y: 0 },
        quill: { turn: 2.7, x: 20, y: 8 },
        runs: { tall: 0.25 },
        ink: { y: -12, tall: 0.45 },
        farFoot: { x: -14, turn: 0.16 },
        nearFoot: { x: 12 },
      },
      steps: 34,
      ease: creep,
    },
    strike: {
      pose: {
        pot: { wide: -0.14, tall: 0 },
        blob: { tall: -0.36, wide: -0.5, x: 8, y: 2 },
        lid: { turn: -0.22, y: -2 },
        quill: { turn: 0.1, x: 6, y: 8 },
        runs: { tall: -0.2 },
        ink: { y: -12, tall: -0.2 },
        farFoot: { x: 5, turn: 0.2 },
        nearFoot: { x: -5 },
      },
      steps: 4,
    },
    // There is nothing left in it.
    rest: {
      pose: {
        pot: { wide: 0.09, tall: -0.2, turn: -0.1 },
        blob: { tall: -1, wide: -0.4 },
        lid: { turn: 0.06, y: 1 },
        quill: { turn: -0.2, x: 12 },
        runs: { tall: 0.2 },
        ink: { y: 12, tall: -0.6, wide: -0.2 },
        farFoot: { x: -7 },
        nearFoot: { x: 8, turn: -0.12 },
      },
      steps: 18,
      ease: overshoot,
    },
    // It sits on its feet, its lid is shut, and its quill hangs down.
    asleep: {
      pose: {
        pot: { wide: 0.07, tall: -0.1, turn: 0.07, y: 6 },
        blob: { tall: -1, wide: -0.4 },
        lid: { turn: 0, y: 2 },
        quill: { turn: -0.35, x: 6 },
        farFoot: { x: -8 },
        nearFoot: { x: 8 },
      },
      steps: 20,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps, attack, isAsleep }, time, walked }) {
    const step = Math.sin(walked / 9) * 0.3
    const slosh = Math.sin(time * 0.11)
    const isWarning = mood === "windup"
    const boil = isWarning ? Math.sin(moodSteps * 0.7) : 0
    // A ball that can be hit back is seen on it first, as large as it will be.
    const isBall = attack === ASK && isWarning
    const ball = isBall ? Math.min(1, moodSteps / 30) : 0
    /** It is thrown back by what it spits out, and wobbles. */
    const recoil = mood === "strike" ? Math.exp(-moodSteps / 7) : 0
    // What boils in it knocks at the lid.
    const knock = Math.max(0, Math.sin(time * (isAsleep ? 0.05 : 0.055))) ** 12
    const isCalm = mood === "idle"
    return {
      all: { x: -recoil * 9, turn: -recoil * 0.12 },
      pot: {
        turn: isCalm ? slosh * 0.05 : boil * 0.03,
        tall: slosh * 0.014,
      },
      ink: { turn: Math.sin(time * 0.11 - 1) * 0.1 + boil * 0.12 },
      runs: { tall: Math.sin(time * 0.06) * 0.12 },
      blob: {
        wide: boil * 0.06 + ball * 0.22,
        tall: -boil * 0.08 + ball * 0.35,
        y: -ball * 6,
      },
      lid: {
        turn: isCalm ? -knock * 0.22 : isWarning ? boil * 0.09 : 0,
      },
      quill: { turn: Math.sin(time * 0.08) * 0.06 + boil * 0.05 },
      farFoot: { turn: step },
      nearFoot: { turn: -step },
    }
  },
  glow: { color: "#3a7ae0", floor: "#a880ff" },
  splinters: [BLUE, INK, BLUE_HIGH, BRASS, QUILL],
}
