import { along, between, line, round, type Stroke, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const FUR = "#b45e1c"
const FUR_LIGHT = "#ffbe62"
const FUR_DEEP = "#54141e"
const ROSE = "#e07ab0"
const ROSE_DEEP = "#742a7c"
const MASK = "#e2a878"
const WING = "#5840b8"
const LINEN = "#f0e0c4"
const LINEN_DEEP = "#8a6a9a"
const BRASS = "#eaa632"
const BRASS_DEEP = "#7a3440"
const NIGHT = "#150a2c"

/** It is as good as blind, and has never said so. */
const EYES = {
  at: [
    [-9, -7],
    [23, -7],
  ],
  size: [12, 11],
  color: "#ffc83a",
  high: "#fffac8",
  dark: NIGHT,
} as const

/** It hears a pin drop two towers away, and what the pin said. */
const ear = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: at([
        -6, 16, 2, -14, 30, -40, 66, -54, 98, -52, 108, -32, 98, -4, 70, 18, 34,
        26,
      ]),
      colors: [FUR],
      light: 1.28,
      outer: 6,
      painted: { deep: FUR_DEEP, high: FUR_LIGHT, round: 18 },
    },
    {
      points: at([
        14, 10, 18, -10, 40, -30, 68, -42, 92, -40, 97, -28, 86, -6, 64, 8, 34,
        15,
      ]),
      colors: [ROSE],
      light: 1.2,
      outer: 3.6,
      painted: {
        deep: ROSE_DEEP,
        high: "#ffc8b8",
        round: 14,
        strokes: [
          wash(at([16, 2, 34, 6]), 20, 0.55),
          // The folds that catch every word.
          ...between(
            at([20, 0, 42, -24, 84, -36]),
            at([28, 8, 58, 2, 90, -18]),
            3,
            (points) => line(points, 3.4, { strength: 0.6 }),
          ),
        ],
      },
    },
  ]
}

const claw = (points: readonly number[], wide: readonly number[]): Glass => [
  {
    points: limb([...points], [...wide]),
    colors: [FUR],
    light: 1.28,
    outer: 4.6,
    painted: { deep: FUR_DEEP, high: FUR_LIGHT, round: 7 },
  },
]
const paw = claw([0, 0, 10, 10, 24, 10], [8, 8, 9])
const foot = claw([0, 0, 4, 12, 16, 15], [8, 8, 7])

/** It points to the right, with its narrow end at 0, 0. */
const trumpet: Glass = [
  {
    points: [0, -5, 24, -8, 42, -22, 52, -25, 52, 25, 42, 22, 24, 8, 0, 5],
    colors: [BRASS],
    light: 1.2,
    outer: 5,
    painted: {
      deep: BRASS_DEEP,
      high: "#fff2a4",
      round: 14,
      grain: 0,
      strokes: [
        line([17, -9, 19, 0, 17, 9], 3, { width: [3] }),
        line([23, -9, 25, 0, 23, 9], 2.2, { width: [2.2] }),
        ...between([28, -3, 46, -14], [28, 3, 46, 14], 4, (points) =>
          line(points, 2.2, { strength: 0.6 }),
        ),
      ],
    },
  },
  {
    points: [49, -24, 56, -12, 57, 0, 56, 12, 49, 24, 46, 0],
    colors: [NIGHT],
    light: 0.5,
    outer: 3.6,
    painted: {},
  },
]

/** It has folded them around itself, like somebody who was never here. */
const wing = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: at([
        -6, -16, 16, -18, 30, 4, 34, 34, 26, 62, 20, 48, 10, 64, 4, 48, -8, 52,
      ]),
      colors: [WING],
      light: 1.3,
      outer: 5.5,
      painted: {
        deep: "#1e0c50",
        high: "#d09aff",
        round: 14,
        strokes: [
          line(at([4, -14, 20, 14, 26, 56]), 3, { strength: 0.7 }),
          line(at([0, -12, 8, 18, 10, 58]), 3, { strength: 0.7 }),
        ],
      },
    },
  ]
}

const mouth = (a: number, b: number): Shape => ({
  points: round(9, 16, a, b),
  colors: [NIGHT],
  light: 0.5,
  outer: 2.6,
  painted: {},
})
/** Pressed together, as of one who has said nothing at all. */
const lips: Shape = {
  points: [-4, 14, 9, 18, 24, 13, 23, 17, 9, 23, -3, 18],
  colors: [NIGHT],
  light: 0.5,
  outer: 1,
  painted: {},
}

/** Short hairs that go down along its belly. */
const tufts = (points: readonly number[], count: number): Stroke[] =>
  along(points, count, (x, y, way, i) =>
    line(
      [
        x,
        y,
        x + Math.sin(way) * 3,
        y + 6,
        x + Math.sin(way) * 2 + (i % 2 ? 3 : -3),
        y + 12,
      ],
      2.6,
      { strength: 0.6 },
    ),
  )

/** It says it is only here for the view. Its trumpet is for listening, and for telling. */
export const eavesdropper: FoeGlass = {
  scale: 0.72,
  parts: {
    body: { at: [0, -74] },
    farFoot: { on: "body", at: [14, 40], late: 0.3, hangs: true, glass: foot },
    nearFoot: {
      on: "body",
      at: [-16, 42],
      late: 0.35,
      hangs: true,
      glass: foot,
    },
    farEar: { on: "body", at: [18, -24], late: 0.3, glass: ear(1) },
    nearEar: { on: "body", at: [-16, -24], late: 0.3, glass: ear(-1) },
    farWing: {
      on: "body",
      at: [32, -12],
      late: 0.3,
      points: 1.4,
      glass: wing(1),
    },
    nearWing: {
      on: "body",
      at: [-34, -12],
      late: 0.3,
      points: 1.7,
      glass: wing(-1),
    },
    trunk: {
      on: "body",
      glass: [
        {
          points: [
            0, -54, 24, -48, 42, -26, 46, 4, 42, 34, 24, 52, -4, 55, -30, 48,
            -44, 26, -44, -4, -38, -30, -22, -48,
          ],
          colors: [FUR],
          light: 1.32,
          outer: 6,
          painted: {
            deep: FUR_DEEP,
            high: FUR_LIGHT,
            round: 34,
            hatch: 0.14,
            strokes: [
              ...tufts([-36, 0, -34, 22, -22, 36], 4),
              // Its belly is softer than what it says.
              wash([-8, 42, 8, 38, 24, 36], 17, 0.5, "#ffcc7a"),
              ...tufts([-10, 34, 8, 40, 26, 32], 4),
              wash([-24, -42, 4, -46, 28, -40], 12, 0.5),
            ],
          },
        },
        {
          // A pale face, like that of an owl: all that it hears ends up here.
          points: [
            6, -28, 20, -37, 38, -28, 42, -6, 32, 14, 8, 24, -18, 15, -30, -6,
            -26, -28, -8, -37,
          ],
          colors: [MASK],
          light: 1.28,
          outer: 2.6,
          painted: {
            deep: "#9a3c5c",
            high: "#ffe6b0",
            round: 14,
            strokes: [wash([-22, 8, 8, 18, 34, 6], 9, 0.35)],
          },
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
            -30, 9, -22, -10, -2, -18, 22, -12, 34, 9, 24, 5, 14, 10, 2, 6, -10,
            10, -20, 5,
          ],
          colors: [LINEN],
          light: 1.25,
          outer: 5,
          painted: {
            deep: LINEN_DEEP,
            high: "#fffbe4",
            round: 13,
            strokes: between(
              [0, -14, -12, -6, -22, 5],
              [2, -14, 16, -6, 26, 5],
              5,
              (points) => line(points, 2.6, { strength: 0.55 }),
            ),
          },
        },
      ],
    },
    face: {
      on: "body",
      at: [0, -12],
      blinks: true,
      looks: {
        idle: lamps(EYES, "sly"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "shut"),
        rest: lamps(EYES, "calm"),
        "rest startled": lamps(EYES, "dazed"),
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
    // It takes the other end to its mouth, and lays its ears back.
    windup: {
      pose: {
        body: { turn: -0.16, wide: 0.08, tall: 0.04, x: -4 },
        trumpet: { x: 2, y: 50, turn: -0.1, wide: 0.04, tall: 0.06 },
        farPaw: { turn: -0.2 },
        farEar: { turn: -0.16, wide: -0.12 },
        nearEar: { turn: 0.16, wide: -0.12 },
        farWing: { turn: -0.35 },
        nearWing: { turn: 0.35 },
      },
      steps: 26,
      ease: creep,
    },
    strike: {
      pose: {
        body: { turn: 0.14, wide: 0.05, tall: -0.05, x: 2 },
        trumpet: { x: 4, y: 50, turn: 0, wide: 0.05, tall: 0.2 },
        farPaw: { turn: -0.2, x: 4 },
        farEar: { turn: 0.5, wide: -0.2 },
        nearEar: { turn: -0.5, wide: -0.2 },
        farWing: { turn: -0.7 },
        nearWing: { turn: 0.7 },
      },
      steps: 4,
    },
    // And? What did they say?
    rest: {
      pose: {
        body: { turn: 0.08, y: 3 },
        trumpet: { turn: -0.35 },
        farPaw: { turn: -1.2 },
        farEar: { turn: 0.16, y: 5 },
        nearEar: { turn: -0.16, y: 5 },
      },
      steps: 16,
      ease: overshoot,
    },
    "rest startled": {
      pose: {
        body: { turn: -0.1, tall: -0.14, wide: 0.08, y: 14 },
        trumpet: { x: 18, y: 84, turn: 0.1, wide: -0.1, tall: -0.1 },
        farPaw: { turn: -1.7, x: 2, y: -8 },
        farEar: { turn: 0.85, tall: -0.1, y: 6 },
        nearEar: { turn: -0.85, tall: -0.1, y: 6 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, down }) {
    const isStartled = attack === "startled"
    const sway = Math.sin(time * 0.05)
    const listens = mood === "idle" || (mood === "rest" && !isStartled)
    /** One ear and then the other pricks up at something. */
    const prick = (at: number) =>
      listens ? Math.max(0, Math.sin(time * 0.07 + at)) ** 6 * 0.34 : 0
    const ringing = isStartled ? Math.sin(moodSteps * 1.3) * 0.05 : 0
    // They are so large that they wave as it goes up and down.
    const wave = listens ? Math.sin(time * 0.055) * 0.08 - down * 0.03 : 0
    const breath = mood === "windup" ? Math.min(1, moodSteps / 40) * 0.05 : 0
    return {
      body: {
        turn: listens ? sway * 0.05 : ringing,
        // It bobs on its own ears.
        y: listens ? Math.sin(time * 0.055) * 3 : 0,
        wide: breath,
      },
      farEar: { turn: -prick(0) + ringing + wave },
      nearEar: { turn: prick(2.4) - ringing - wave },
      farWing: { turn: -sway * 0.07 - ringing * 2 },
      nearWing: { turn: sway * 0.07 + ringing * 2 },
      trumpet: {
        turn:
          mood === "strike"
            ? Math.sin(moodSteps * 2.2) * 0.05
            : listens
              ? Math.sin(time * 0.05 + 0.8) * 0.12
              : 0,
      },
    }
  },
  glow: { color: "#a85a2a", floor: "#ffb870" },
  splinters: [FUR, FUR_LIGHT, WING, BRASS, LINEN],
}
