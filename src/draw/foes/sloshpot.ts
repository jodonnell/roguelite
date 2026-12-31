import { ASK } from "@/src/sim/foes/ask"
import { line, ring, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep } from "../pose"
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

const glass = { deep: BLUE_DEEP, high: BLUE_HIGH }
const ink = { deep: INK_DEEP, high: INK_HIGH }

const foot: Glass = [
  {
    points: [-13, 0, -14, -12, 4, -15, 18, -8, 21, 1],
    colors: ["#2a5aa0"],
    painted: glass,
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

/** A full pot of ink that is easily upset. */
export const sloshpot: FoeGlass = {
  trick: ["ink", "blob"],
  parts: {
    farFoot: { at: [-22, 0], glass: foot },
    nearFoot: { at: [18, 0], glass: foot },
    pot: { at: [0, -10], hops: 0.3 },
    quill: {
      on: "pot",
      at: [-10, -66],
      late: 0.45,
      glass: [
        {
          points: [
            -4, 10, -10, -12, -22, -31, -19, -52, -5, -39, 4, -14, 4, 10,
          ],
          colors: [QUILL],
          outer: 5.4,
          painted: {
            deep: "#a8587a",
            high: "#fffbe6",
            round: 9,
            strokes: [
              line([0, 6, -4, -16, -15, -44], 2.8, { paint: "#8a4a6a" }),
              line([-17, -26, -9, -24], 2.2, { paint: "#8a4a6a" }),
              line([-3, -31, -9, -27], 2.2, { paint: "#8a4a6a" }),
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
            -30, -78, -52, -54, -56, -26, -38, -2, 0, 4, 38, -2, 56, -26, 52,
            -54, 30, -78,
          ],
          colors: [BLUE],
          outer: 6,
          painted: {
            ...glass,
            round: 22,
            relief: 0.8,
            hatch: 0.1,
            strokes: [wash([-44, -52, -38, -62, -28, -70], 9, 0.7, "#d8fff8")],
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
          points: [-41, -10, 41, -10, 42, 8, -42, 8],
          isSharp: true,
          colors: ["#2868b8"],
          outer: 6,
          painted: { ...glass, round: 9 },
        },
      ],
    },
    face: {
      on: "pot",
      blinks: false,
      looks: {
        idle: [
          {
            points: [9, -45, 17, -41, 26, -46, 25, -41, 17, -36, 10, -40],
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
              2, -42, 11, -47, 18, -43, 25, -47, 33, -42, 25, -36, 18, -38, 11,
              -36,
            ],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
        ],
        strike: [
          disc(20, -37, 13, 14, NIGHT, {
            light: 0.5,
            outer: 2.4,
            painted: {},
          }),
          disc(20, -30, 8, 6, INK, {
            light: 1.3,
            outer: NO_LEAD,
            painted: ink,
          }),
        ],
        rest: [
          {
            points: [6, -34, 18, -42, 30, -34, 28, -30, 18, -36, 9, -30],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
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
      },
    },
  },
  poses: {
    idle: { pose: { blob: { tall: -0.8, wide: -0.2 } } },
    // It swells up, and the ink with it.
    windup: {
      pose: {
        pot: { wide: 0.2, tall: -0.13 },
        blob: { tall: -0.1, wide: 0.3 },
        quill: { x: -8, turn: -0.3 },
        ink: { y: -10, tall: 0.35 },
        farFoot: { x: -10 },
        nearFoot: { x: 10 },
      },
      steps: 42,
      ease: creep,
    },
    strike: {
      pose: {
        pot: { wide: -0.14, tall: 0.06, y: 0 },
        blob: { tall: -0.75, wide: -0.3, y: 0 },
        quill: { turn: 0.3, y: 16 },
        ink: { y: -4, tall: -0.2 },
      },
      steps: 4,
    },
    // There is nothing left in it.
    rest: {
      pose: {
        pot: { wide: 0.05, tall: -0.1, turn: -0.08 },
        blob: { tall: -0.95, wide: -0.4 },
        quill: { turn: -0.75 },
        ink: { y: 12, tall: -0.55, wide: -0.2 },
      },
      steps: 18,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }) {
    const step = Math.sin(walked / 9) * 0.3
    const slosh = Math.sin(time * 0.11)
    const boil = mood === "windup" ? Math.sin(moodSteps * 0.7) : 0
    // A ball that can be hit back is seen on it first, as large as it will be.
    const isBall = attack === ASK && mood === "windup"
    const ball = isBall ? Math.min(1, moodSteps / 30) : 0
    /** It is thrown back by what it spits out, and wobbles. */
    const recoil = mood === "strike" ? Math.exp(-moodSteps / 7) : 0
    return {
      all: { x: -recoil * 18, turn: -recoil * 0.16 },
      pot: {
        turn: mood === "idle" ? slosh * 0.05 : boil * 0.03,
        tall: slosh * 0.012,
      },
      ink: { turn: Math.sin(time * 0.11 - 1) * 0.1 + boil * 0.12 },
      blob: {
        wide: boil * 0.06 + ball * 0.25,
        tall: -boil * 0.08 + ball * 0.55,
        y: -ball * 10,
      },
      quill: { turn: Math.sin(time * 0.08) * 0.05 },
      farFoot: { turn: step },
      nearFoot: { turn: -step },
    }
  },
  glow: { color: "#3a7ae0", floor: "#a880ff" },
  splinters: [BLUE, INK, BLUE_HIGH, INK_DEEP, QUILL],
}
