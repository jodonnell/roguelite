import type { Glass } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT, NO_LEAD } from "./pieces"

const TURQUOISE = "#3fc8b8"
const PALE = "#b8fff0"
const VIOLET = "#7a5ad0"
const GOLD = "#ffcf4a"
const CORAL = "#ff6a5a"

const EYES = {
  at: [
    [-6, 48],
    [24, 48],
  ],
  size: 11,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(9, 72, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
]

/** Rings of sound, on this side of it. */
const ringing = (way: 1 | -1, color: string): Glass =>
  [0, 22].map((far) => ({
    points: [
      way * (64 + far),
      10 - far * 0.6,
      way * (80 + far * 1.2),
      44,
      way * (66 + far),
      82 + far * 0.6,
      way * (72 + far),
      44,
    ],
    colors: [color],
    light: 1.7,
    outer: NO_LEAD,
  }))

/** The ghost of a small bell, that keeps others from harm. */
export const dingle: FoeGlass = {
  scale: 0.53,
  trick: ["clapper"],
  parts: {
    // It hangs from up here, and swings to and fro.
    bell: { at: [0, -106], late: 0.1, points: Math.PI / 2 },
    clapper: {
      on: "bell",
      at: [0, 42],
      late: 0.55,
      hangs: true,
      glass: [
        {
          points: [-4, 0, 4, 0, 5, 36, -5, 36],
          colors: [GOLD],
          isSharp: true,
          outer: 4,
        },
        disc(0, 46, 14, 14, CORAL, {
          light: 1.15,
          cut: (x) => (x < 0 ? 0 : 1),
        }),
      ],
    },
    dome: {
      on: "bell",
      glass: [
        {
          points: [
            -22, 14, 0, 6, 22, 14, 34, 40, 40, 66, 54, 92, 0, 96, -54, 92, -40,
            66, -34, 40,
          ],
          colors: [TURQUOISE, "#5ad8d0", "#2fb0b0"],
          light: 1.05,
          cut: (x, y) =>
            (y < 34 ? 0 : 4) + (x < -y * 0.24 ? 0 : x < y * 0.24 ? 1 : 2),
        },
        {
          points: [-32, 34, -24, 24, -28, 48, -38, 68, -40, 60],
          colors: ["#ffffff"],
          light: 1.5,
          outer: 1.6,
        },
      ],
    },
    hem: {
      on: "bell",
      at: [0, 92],
      late: 0.2,
      points: Math.PI / 2,
      glass: [
        {
          points: [-60, -10, 60, -10, 62, 6, -62, 6],
          colors: [PALE, "#8ff0e0"],
          light: 1.15,
          cut: (x) => Math.floor((x + 62) / 25),
        },
      ],
    },
    eyes: {
      on: "bell",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "shut"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "tired"),
      },
    },
    mouth: {
      on: "bell",
      looks: {
        idle: mouth(5, 3),
        windup: mouth(6, 7),
        strike: mouth(15, 13),
        rest: mouth(6, 3),
      },
    },
    cap: {
      on: "bell",
      at: [0, 14],
      late: 0.2,
      bends: [-1.8, -2.5, -3.3, -4, -4.4],
      glass: [
        {
          points: [
            0, -26, 16, -24, 32, -15, 50, -8, 54, 0, 50, 7, 32, 14, 16, 24, 0,
            26,
          ],
          colors: [VIOLET, "#9a6af0"],
          cut: (x) => Math.floor(x / 14),
        },
        disc(57, 0, 10, 10, GOLD, { light: 1.3 }),
      ],
    },
    band: {
      on: "bell",
      at: [0, 14],
      glass: [
        {
          points: [-32, -9, 32, -9, 34, 7, -34, 7],
          colors: ["#fff0c4"],
          cut: (x) => Math.floor((x + 34) / 23),
        },
      ],
    },
    leftRing: {
      on: "bell",
      light: "#ffb03a",
      looks: {
        windup: ringing(-1, "#ffb03a"),
        strike: ringing(-1, "#fff0a0"),
      },
    },
    rightRing: {
      on: "bell",
      light: "#ffb03a",
      looks: {
        windup: ringing(1, "#ffb03a"),
        strike: ringing(1, "#fff0a0"),
      },
    },
  },
  poses: {
    idle: { pose: { leftRing: { wide: -0.4 }, rightRing: { wide: -0.4 } } },
    // It swings higher and higher, with its eyes shut.
    windup: {
      pose: { bell: { tall: 0.05, wide: -0.07, y: 0 } },
      steps: 24,
      ease: overshoot,
    },
    strike: {
      pose: {
        bell: { tall: -0.1, wide: 0.1, y: 6 },
        leftRing: { wide: 0.35, tall: 0.2, y: -8 },
        rightRing: { wide: 0.35, tall: 0.2, y: -8 },
      },
      steps: 5,
    },
    rest: {
      pose: {
        bell: { y: 6, tall: -0.05, wide: -0.03 },
        clapper: { y: 4 },
        leftRing: { wide: -0.4 },
        rightRing: { wide: -0.4 },
      },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    const isWarning = mood === "windup"
    const wide = isWarning ? Math.min(0.13, 0.05 + moodSteps * 0.005) : 0.08
    const swing = isWarning
      ? Math.sin(moodSteps * 0.3) * wide
      : Math.sin(time * 0.07) * wide
    const hum = Math.sin(time * 0.8) * 0.12
    return {
      bell: {
        turn: mood === "strike" ? Math.sin(moodSteps * 0.9) * 0.1 : swing,
      },
      leftRing: { wide: hum, tall: hum * 0.5 },
      rightRing: { wide: hum, tall: hum * 0.5 },
    }
  },
  splinters: [TURQUOISE, PALE, VIOLET, GOLD, CORAL],
}
