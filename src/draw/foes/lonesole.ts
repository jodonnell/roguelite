import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const MOSS = "#84d64e"
const FERN = "#a8ee6a"
const PLUM = "#a04ab0"
const TAN = "#e8b060"
const CREAM = "#fff0c4"
const PINK = "#ff8fa8"

const EYES = {
  at: [
    [22, -104],
    [54, -98],
  ],
  size: 14,
} as const

/** The nails that come out of its sole. They look like teeth, and it knows. */
const nails: Shape[] = [62, 82, 102, 122].map((x) => ({
  points: [x - 8, -6, x + 8, -6, x, -27],
  colors: ["#ffffff"],
  isSharp: true,
  light: 1.1,
  outer: 3,
}))

const crossLace = (y: number): Shape => ({
  points: [0, y - 5, 34, y + 3, 33, y + 10, -1, y + 2],
  colors: [CREAM],
  isSharp: true,
  light: 1.1,
  outer: 3,
})

const sole: Glass = [
  ...nails,
  {
    points: [
      -8, -10, 134, -10, 142, 0, 138, 9, 60, 9, 40, 8, 38, 16, -10, 16, -12, 2,
    ],
    colors: [TAN, "#d09848"],
    isSharp: true,
    cut: (x) => Math.floor((x + 12) / 30),
  },
]

/** An old boot that has lost the other one, and hangs about until it is found. */
export const lonesole: FoeGlass = {
  scale: 0.57,
  parts: {
    boot: { at: [0, 0], hops: 0.2 },
    // It hangs out of the top when there is nothing left to say.
    tongue: {
      on: "boot",
      at: [6, -128],
      late: 0.35,
      bends: [-1.5, -1.3, -0.9, -0.5],
      glass: [
        {
          points: [0, -14, 18, -17, 32, -15, 38, 0, 32, 15, 18, 17, 0, 14],
          colors: [PINK, "#ff7a98"],
          cut: (_, y) => (y < 0 ? 0 : 1),
          inner: 2.6,
        },
      ],
    },
    gullet: {
      on: "boot",
      at: [-40, -22],
      glass: [
        {
          points: [0, -10, 110, -14, 112, 4, 100, 16, 0, 12],
          colors: [NIGHT],
          light: 0.4,
        },
      ],
    },
    sole: { on: "boot", at: [-56, -16], glass: sole },
    upper: {
      on: "boot",
      glass: [
        {
          points: [
            -42, -132, -10, -136, 26, -132, 28, -98, 46, -80, 72, -66, 82, -44,
            80, -26, 20, -24, -60, -24, -62, -44, -48, -76,
          ],
          colors: [MOSS, FERN, "#6cc244"],
          cut: (x, y) =>
            (y < -98 ? 0 : y < -60 ? 3 : 6) + Math.floor((x + 62) / 44),
        },
        // A toe cap that was polished once.
        {
          points: [52, -76, 72, -68, 84, -44, 81, -25, 50, -24, 44, -46],
          colors: [TAN, "#f4c878"],
          light: 1.05,
          cut: (_, y) => (y < -48 ? 0 : 1),
        },
        {
          points: [-46, -70, -16, -74, -12, -42, -44, -38],
          colors: [PLUM, "#b860c4"],
          isSharp: true,
          cut: (x, y) => (x + y < -86 ? 0 : 1),
        },
        crossLace(-118),
        crossLace(-98),
      ],
    },
    cuff: {
      on: "boot",
      at: [-8, -132],
      glass: [
        {
          points: [-40, -11, 38, -11, 40, 8, -40, 8],
          colors: [CREAM, "#f0d898"],
          isSharp: true,
          cut: (x) => Math.floor((x + 40) / 20),
        },
      ],
    },
    // The bow it hangs by.
    bow: {
      on: "boot",
      at: [0, -140],
      late: 0.4,
      glass: [
        {
          points: [0, 2, -14, -16, -34, -14, -30, 2, -12, 6],
          colors: [CREAM],
          outer: 4,
        },
        {
          points: [0, 2, 14, -16, 34, -14, 30, 2, 12, 6],
          colors: [CREAM],
          outer: 4,
        },
        disc(0, 0, 7, 7, "#ffd45a", { outer: 3, light: 1.3 }),
      ],
    },
    eyes: {
      on: "boot",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "tired"),
        "idle dropped": eyes({ ...EYES, isHarmless: true }, "wide"),
        "rest dropped": eyes(EYES, "dazed"),
      },
    },
  },
  poses: {
    idle: {
      pose: {
        boot: { turn: 0.12 },
        tongue: { wide: -0.5 },
        gullet: { tall: -0.6 },
      },
    },
    // It draws itself up by its lace, with its toe in the air.
    windup: {
      pose: {
        boot: { turn: -0.24, y: -6, tall: 0.02, wide: -0.04 },
        sole: { turn: 0.27 },
        gullet: { turn: 0.14, tall: 1.1 },
        tongue: { wide: -0.6 },
        eyes: { y: -4, wide: 0.1, tall: 0.1 },
      },
      steps: 14,
      ease: overshoot,
    },
    // All of its weight is in its sole.
    strike: {
      pose: {
        boot: { tall: 0, wide: -0.03 },
        gullet: { tall: -0.7 },
        tongue: { wide: -0.45 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        boot: { tall: -0.13, wide: 0.07 },
        upper: { turn: -0.05 },
        gullet: { tall: 0.1 },
        tongue: { wide: 0.1 },
        eyes: { y: 8 },
      },
      steps: 10,
      ease: easeOut,
    },
    "idle dropped": {
      pose: { boot: { turn: 0.35, tall: 0.05 }, tongue: { wide: 0.1 } },
      steps: 6,
    },
    "rest dropped": {
      pose: {
        boot: { turn: -0.1, tall: -0.2, wide: 0.1 },
        gullet: { tall: 0.2 },
        tongue: { wide: 0.1 },
        eyes: { y: 10 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, ahead }) {
    const sway = Math.sin(time * 0.06)
    /** It walks on air, as it can't leave off. */
    const stride = mood === "idle" ? Math.sin(time * 0.16) * Math.abs(ahead) : 0
    const pant = mood === "rest" ? Math.sin(moodSteps * 0.2) : 0
    const mutter = mood === "idle" ? Math.max(0, Math.sin(time * 0.21)) : 0
    return {
      boot: { turn: (mood === "idle" ? sway * 0.05 : 0) + stride * 0.03 },
      sole: { turn: mutter * 0.05 + pant * 0.03 },
      gullet: { tall: mutter * 0.3 },
      tongue: { wide: pant * 0.08 },
    }
  },
  splinters: [MOSS, FERN, TAN, PLUM, CREAM],
}
