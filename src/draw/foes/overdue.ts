import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const LAVENDER = "#a890f0"
const DEEP = "#6a52c0"
const FACE = "#dccfff"
const GOLD = "#ffcf4a"
const PAPER = "#fff0c4"
const RED = "#e8384a"

const EYES = {
  at: [
    [-2, -30],
    [28, -30],
  ],
  size: 12,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(16, -6, a, b, NIGHT, { light: 0.4, outer: 2.4 }),
]

const line = (x: number): Shape => ({
  points: [x, -11, x + 5, -11, x + 5, 9, x, 9],
  colors: [RED],
  isSharp: true,
  outer: 1.4,
})

/** Half-moon glasses, over which it looks. */
const glasses: Glass = [-2, 28].map((x) => ({
  points: [x - 15, 0, x + 15, 0, x + 11, 12, x, 17, x - 11, 12],
  colors: ["#a8f0ff"],
  light: 1.35,
  outer: 3.6,
}))

/** The ghost of a librarian. It has a long bill for whoever kept a book. */
export const overdue: FoeGlass = {
  scale: 0.56,
  trick: ["bill"],
  parts: {
    sack: {
      at: [-26, -96],
      late: 0.45,
      hangs: true,
      looks: {
        "idle laden": [
          {
            points: [
              6, -10, -10, 8, -46, 26, -62, 62, -40, 92, 0, 92, 22, 60, 12, 20,
            ],
            colors: ["#c9743a", "#b8602c"],
            cut: (x, y) => (y < 48 ? 0 : 3) + (x < -20 ? 0 : 1),
          },
          disc(-22, 54, 18, 18, GOLD, {
            light: 1.5,
            cut: (x) => (x < -22 ? 0 : 1),
          }),
        ],
      },
    },
    // Its gown ends in nothing, and comes after it.
    tail: {
      at: [-2, -48],
      late: 0.55,
      points: Math.PI / 2,
      glass: [
        {
          points: [
            -40, -12, 34, -12, 38, 12, 32, 28, 22, 20, 10, 36, -6, 22, -22, 40,
            -34, 24, -52, 32, -50, 12,
          ],
          colors: [LAVENDER, "#8f78e0", DEEP],
          cut: (x, y) => Math.floor((x - y * 0.1 + 60) / 24),
        },
      ],
    },
    gown: {
      at: [0, -48],
      late: 0.08,
      glass: [
        {
          points: [-26, -46, 26, -46, 38, -14, 40, 6, -46, 6, -40, -16],
          colors: [LAVENDER, "#9a80e8"],
          cut: (x) => (x < -12 ? 0 : x < 12 ? 1 : 2),
        },
      ],
    },
    head: { on: "gown", at: [0, -44], late: 0.2 },
    bun: {
      on: "head",
      at: [-26, -48],
      late: 0.35,
      hops: 0.3,
      glass: [
        {
          points: [-30, -26, -24, -32, 24, 4, 32, 14, 18, 10],
          colors: ["#ffb03a"],
          isSharp: true,
          outer: 4,
          cut: (x) => (x < 14 ? 0 : 1),
        },
        disc(-4, -8, 19, 18, DEEP, { cut: (x, y) => (x + y < -12 ? 0 : 1) }),
      ],
    },
    skull: {
      on: "head",
      glass: [
        {
          points: ellipse(8, -28, 38, 40, 16),
          colors: [FACE, "#c8b8ff"],
          light: 1.05,
          cut: (x, y) => (y < -6 ? 0 : 1) + (x < 6 ? 0 : 2),
        },
        {
          points: [
            -32, -28, -24, -62, 4, -76, 38, -62, 44, -46, 12, -58, -12, -46,
          ],
          colors: [DEEP, "#5a42a8"],
          cut: (x) => (x < 4 ? 0 : 1),
        },
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "tired"),
        "idle laden": eyes(EYES, "calm"),
      },
    },
    glasses: {
      on: "head",
      at: [2, -26],
      hops: 0.35,
      late: 0.1,
      glass: glasses,
    },
    mouth: {
      on: "head",
      looks: {
        idle: mouth(6, 3),
        windup: mouth(9, 6),
        strike: mouth(12, 10),
        rest: mouth(5, 4),
        "idle laden": [
          {
            points: [2, -8, 16, -2, 30, -10, 26, 2, 14, 7, 4, 1],
            colors: ["#ffffff"],
            outer: 3,
          },
        ],
      },
    },
    collar: {
      on: "gown",
      at: [0, -42],
      glass: [
        {
          points: [-30, -8, 4, 6, 36, -8, 26, 14, 4, 18, -22, 14],
          colors: [PAPER],
          isSharp: true,
          cut: (x) => (x < 4 ? 0 : 1),
        },
      ],
    },
    arm: {
      on: "gown",
      at: [10, -26],
      glass: [
        {
          points: [-8, -10, 18, -13, 44, -16, 46, 12, 18, 10, -8, 9],
          colors: ["#b8a0ff"],
          cut: (x) => (x < 20 ? 0 : 1),
        },
        disc(52, -2, 11, 10, FACE, { light: 1.05 }),
      ],
    },
    bill: {
      on: "arm",
      at: [54, -2],
      late: 0.12,
      isBehind: true,
      bends: [1.2, 1.5, 1.8, 1.6, 1.3],
      glass: [
        {
          points: [0, -18, 58, -18, 53, -9, 61, 0, 53, 9, 58, 18, 0, 18],
          colors: [PAPER, "#ffe2a0"],
          isSharp: true,
          light: 1.1,
          cut: (x) => Math.floor(x / 26),
        },
        ...[12, 26, 40].map(line),
      ],
    },
  },
  poses: {
    idle: { pose: { arm: { turn: -0.15, wide: -0.23 } } },
    // It draws itself up, with the bill high over its head.
    windup: {
      pose: {
        all: { x: -21, turn: -0.1 },
        gown: { tall: 0.08, wide: -0.06 },
        head: { turn: 0.12, x: 6 },
        arm: { turn: -2, wide: -0.35 },
        bill: { wide: 0.2, tall: 0.2 },
        glasses: { y: 4 },
      },
      steps: 38,
      ease: creep,
    },
    strike: {
      pose: {
        all: { turn: 0.16, x: -30 },
        head: { turn: -0.2, x: 6 },
        arm: { turn: -0.35, wide: -0.4 },
        bill: { wide: 0.2, tall: 0.2 },
      },
      steps: 6,
    },
    rest: {
      pose: {
        all: { turn: 0.06, y: 0 },
        gown: { tall: -0.12 },
        head: { turn: 0.2, y: 4 },
        arm: { turn: 0, wide: -0.3 },
        glasses: { y: 9, turn: 0.12 },
      },
      steps: 16,
      ease: easeOut,
    },
    // It has what it came for, and more.
    "idle laden": {
      pose: {
        gown: { turn: 0.1 },
        head: { turn: -0.12 },
        arm: { wide: -1, tall: -1 },
      },
      steps: 8,
    },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    const float = Math.sin(time * 0.07)
    const isAngry = mood === "windup" || mood === "strike"
    /** It hits about itself with the bill all the way. */
    const swat = mood === "strike" ? Math.sin(moodSteps * 0.36) : 0
    return {
      all: { y: isAngry ? 0 : float * 5, turn: swat * 0.04 },
      tail: {
        turn: Math.sin(time * 0.09 + 1) * 0.08,
        wide: Math.sin(time * 0.13) * 0.05,
      },
      arm: { turn: isAngry ? -swat * 0.5 : float * 0.12 },
      head: { turn: Math.sin(time * 0.05) * 0.04 - swat * 0.05 },
    }
  },
  splinters: [LAVENDER, FACE, DEEP, PAPER, GOLD],
}
