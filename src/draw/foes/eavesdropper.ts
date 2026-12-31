import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const PLUM = "#a87cff"
const LILAC = "#d2b4ff"
const BLUSH = "#ff9ac8"
const CREAM = "#fff0c4"
const BRASS = "#ffc23a"
const SKY = "#7fd4ff"

const EYES = {
  at: [
    [-8, -8],
    [22, -8],
  ],
  size: 14,
} as const

/** It hears a pin drop two towers away, and what the pin said. */
const ear = (way: 1 | -1): Glass => {
  const at = (points: number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: at([-4, 14, 4, -22, 26, -50, 54, -58, 62, -34, 50, -4, 24, 16]),
      colors: [PLUM, LILAC, "#9468f0"],
      cut: (x, y) => Math.floor((x * way - y) / 30),
    },
    {
      points: at([10, 4, 16, -18, 32, -38, 48, -44, 51, -30, 40, -8, 24, 6]),
      colors: [BLUSH, "#ffb8d8"],
      light: 1.15,
      outer: 3.6,
      cut: (x, y) => (x * way + y < 4 ? 0 : 1),
    },
  ]
}

const paw: Glass = [
  {
    points: limb([0, 0, 10, 10, 24, 10], [8, 8, 9]),
    colors: [LILAC],
    outer: 4.4,
  },
]

const foot: Glass = [
  { points: limb([0, 0, 4, 12, 16, 15], [8, 8, 7]), colors: [LILAC], outer: 4 },
]

/** It points to the right, with its narrow end at 0, 0. */
const trumpet: Glass = [
  {
    points: [0, -5, 24, -8, 42, -22, 52, -25, 52, 25, 42, 22, 24, 8, 0, 5],
    colors: [BRASS, "#ffd870", "#f0a020"],
    light: 1.1,
    cut: (x) => Math.floor(x / 18),
  },
  {
    points: [49, -24, 56, -12, 57, 0, 56, 12, 49, 24, 46, 0],
    colors: [NIGHT],
    light: 0.4,
    outer: 3,
  },
]

const mouth = (a: number, b: number): Shape =>
  disc(9, 16, a, b, NIGHT, { light: 0.4, outer: 2.6 })
const lips: Shape = {
  points: [-4, 14, 9, 19, 24, 13, 23, 18, 9, 24, -3, 19],
  colors: [NIGHT],
  light: 0.4,
  outer: 1,
}

/** It says it is only here for the view. Its trumpet is for listening, and for telling. */
export const eavesdropper: FoeGlass = {
  scale: 0.57,
  parts: {
    body: { at: [0, -72] },
    farFoot: { on: "body", at: [14, 40], late: 0.3, hangs: true, glass: foot },
    nearFoot: {
      on: "body",
      at: [-16, 42],
      late: 0.35,
      hangs: true,
      glass: foot,
    },
    farEar: { on: "body", at: [16, -38], late: 0.22, glass: ear(1) },
    nearEar: { on: "body", at: [-12, -38], late: 0.22, glass: ear(-1) },
    trunk: {
      on: "body",
      glass: [
        {
          points: [
            0, -54, 24, -48, 42, -26, 46, 4, 42, 34, 24, 52, -4, 55, -30, 48,
            -44, 26, -44, -4, -38, -30, -22, -48,
          ],
          colors: [PLUM, LILAC, "#bc94ff"],
          cut: (x, y) => (y < -20 ? 0 : 2) + (x < 0 ? 0 : 1),
        },
        {
          points: [4, 24, 26, 26, 32, 38, 20, 48, -2, 50, -18, 44, -20, 32],
          colors: [CREAM, "#ffe0a0"],
          outer: 3.6,
          cut: (x) => (x < 6 ? 0 : 1),
        },
      ],
    },
    // Tied under the chin, for respectability.
    bonnet: {
      on: "body",
      at: [2, -46],
      late: 0.1,
      hops: 0.3,
      glass: [
        {
          points: [
            -26, 8, -20, -10, -2, -17, 20, -12, 30, 8, 18, 4, 2, 10, -12, 4,
          ],
          colors: [SKY, "#c8efff"],
          light: 1.1,
          cut: (x) => Math.floor((x + 30) / 14),
        },
      ],
    },
    face: {
      on: "body",
      at: [0, -12],
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "shut"),
        rest: eyes(EYES, "calm"),
        "rest startled": eyes(EYES, "dazed"),
      },
    },
    mouth: {
      on: "body",
      at: [0, -4],
      looks: {
        idle: [lips],
        windup: [mouth(5, 5)],
        strike: [mouth(15, 13)],
        rest: [lips],
        "rest startled": [mouth(9, 11)],
      },
    },
    trumpet: { on: "body", at: [16, -40], glass: trumpet },
    farPaw: { on: "body", at: [26, 14], late: 0.08, glass: paw },
  },
  poses: {
    // The narrow end is in its ear.
    idle: { pose: { trumpet: { turn: -0.5 }, farPaw: { turn: -1.2 } } },
    // It takes the other end to its mouth, and folds its ears away.
    windup: {
      pose: {
        body: { turn: -0.16, wide: 0.06, tall: 0.04, x: -4 },
        trumpet: { x: 2, y: 50, turn: 0 },
        farPaw: { turn: -0.2 },
        farEar: { turn: 0.55, wide: -0.3 },
        nearEar: { turn: -0.55, wide: -0.3 },
      },
      steps: 26,
      ease: creep,
    },
    strike: {
      pose: {
        body: { turn: 0.14, wide: 0.05, tall: -0.05, x: 2 },
        trumpet: { x: 4, y: 50, turn: 0, wide: 0.05, tall: 0.2 },
        farPaw: { turn: -0.2, x: 4 },
        farEar: { turn: 0.7, wide: -0.35 },
        nearEar: { turn: -0.7, wide: -0.35 },
      },
      steps: 4,
    },
    // And? What did they say?
    rest: {
      pose: {
        body: { turn: 0.08, y: 3 },
        trumpet: { turn: -0.35 },
        farPaw: { turn: -1.2 },
        farEar: { wide: 0.06, y: 5 },
        nearEar: { wide: 0.06, y: 5 },
      },
      steps: 16,
      ease: overshoot,
    },
    "rest startled": {
      pose: {
        body: { turn: -0.1, tall: -0.14, wide: 0.08, y: 14 },
        trumpet: { x: 18, y: 84, turn: 0.1, wide: -0.1, tall: -0.1 },
        farPaw: { turn: -1.7, x: 2, y: -8 },
        farEar: { turn: 1.5, tall: -0.1, y: 6 },
        nearEar: { turn: -1.5, tall: -0.1, y: 6 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time }) {
    const isStartled = attack === "startled"
    const sway = Math.sin(time * 0.05)
    const listens = mood === "idle" || (mood === "rest" && !isStartled)
    /** One ear and then the other pricks up at something. */
    const prick = (at: number) =>
      listens ? Math.max(0, Math.sin(time * 0.07 + at)) ** 6 * 0.22 : 0
    const ringing = isStartled ? Math.sin(moodSteps * 1.3) * 0.05 : 0
    const breath = mood === "windup" ? Math.min(1, moodSteps / 40) * 0.05 : 0
    return {
      body: { turn: listens ? sway * 0.05 : ringing, wide: breath },
      farEar: { turn: -prick(0) + ringing },
      nearEar: { turn: prick(2.4) - ringing },
      trumpet: {
        turn: mood === "strike" ? Math.sin(moodSteps * 2.2) * 0.05 : 0,
      },
    }
  },
  splinters: [PLUM, LILAC, BLUSH, BRASS, SKY],
}
