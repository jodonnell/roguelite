import { ASK } from "@/src/sim/foes/ask"
import type { Glass } from "../glass/paintPart"
import { creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const BLUE = "#4a9fd8"
const PALE = "#8fd0f0"
const NAVY = "#2f5fa8"
const INK_GLASS = "#6a35d8"
const DEEP_INK = "#4a22a8"
const QUILL = "#fff0d0"

const foot: Glass = [
  {
    points: [-12, 0, -13, -13, 6, -14, 18, -6, 20, 1],
    colors: ["#38408a"],
    light: 0.9,
  },
]

const EYES = {
  at: [
    [2, -66],
    [32, -66],
  ],
  size: 12,
} as const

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
            -4, 10, -10, -12, -21, -32, -18, -52, -6, -38, 3, -14, 4, 10,
          ],
          colors: [QUILL, "#ffd98a"],
          cut: (_, y) => Math.floor((y + 60) / 16),
          outer: 5,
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
          colors: [INK_GLASS, "#8a4ff0"],
          cut: (x, y) => (x + y * 0.4 < -8 ? 0 : 1),
          light: 1.25,
        },
        disc(-18, -20, 6, 8, "#d8c0ff", { light: 1.6, outer: 1.6 }),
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
          colors: [BLUE, "#58b0e0"],
          cut: (x, y) => (y < -44 ? 0 : 4) + Math.floor((x + 60) / 38),
        },
        {
          points: [-46, -50, -36, -64, -30, -60, -40, -44, -42, -28, -48, -30],
          colors: ["#e0f6ff"],
          light: 1.5,
          outer: 1.8,
        },
      ],
    },
    ink: {
      on: "pot",
      at: [0, -28],
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [
            -53, -10, -28, -14, 0, -8, 28, -14, 53, -10, 51, 8, 38, 24, 0, 30,
            -38, 24, -51, 8,
          ],
          colors: [INK_GLASS, DEEP_INK],
          cut: (x, y) => Math.floor((x + 50) / 34) + (y > 8 ? 4 : 0),
          light: 1.1,
          outer: 3.4,
        },
      ],
    },
    rim: {
      on: "pot",
      at: [0, -82],
      glass: [
        {
          points: [-40, -10, 40, -10, 42, 8, -42, 8],
          colors: [NAVY, "#3a72c0"],
          isSharp: true,
          cut: (x) => Math.floor((x + 42) / 28),
        },
      ],
    },
    face: {
      on: "pot",
      blinks: false,
      looks: {
        idle: [disc(18, -46, 7, 4, NIGHT, { light: 0.4, outer: 2.4 })],
        windup: [
          // Its lips are pressed together over all that ink.
          {
            points: [
              4, -46, 12, -50, 20, -45, 28, -50, 34, -45, 26, -40, 12, -40,
            ],
            colors: [NIGHT],
            light: 0.4,
            outer: 2.4,
          },
        ],
        strike: [
          disc(20, -42, 12, 14, NIGHT, { light: 0.4, outer: 3 }),
          disc(20, -34, 7, 5, INK_GLASS, { light: 1.4, outer: 1.6 }),
        ],
        rest: [
          {
            points: [8, -38, 18, -46, 30, -39, 28, -35, 18, -40, 10, -34],
            colors: [NIGHT],
            light: 0.4,
            outer: 2,
          },
        ],
      },
    },
    eyes: {
      on: "pot",
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "tired"),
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
  splinters: [BLUE, INK_GLASS, PALE, DEEP_INK, QUILL],
}
