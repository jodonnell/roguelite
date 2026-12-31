import { ellipse, limb } from "../glass/shapes"
import type { Glass, Shape } from "../glass/paintPart"
import { easeIn, creep } from "../pose"
import type { FoeGlass } from "./figure"

const ROSE = "#e0486a"
const DEEP_ROSE = "#a02a52"
const GOLD = "#ffc23a"
const PAPER = ["#fff0c4", "#ffdf9a"]

/** Pages that are its wings, spread out like a fan from 0, 0. */
const pages = (from: number, to: number, count: number, long: number): Glass =>
  Array.from({ length: count }, (_, i) => {
    const way = from + ((to - from) * i) / Math.max(1, count - 1)
    const far = long * (1 - 0.09 * i)
    const at = (part: number) => [
      Math.cos(way) * far * part,
      Math.sin(way) * far * part,
    ]
    return {
      points: limb(
        [...at(0), ...at(0.45), ...at(0.85), ...at(1)],
        [4, 13, 15, 8],
      ),
      colors: [PAPER[i % 2]],
      outer: 4,
    }
  })

const teeth = (from: number, count: number, way: 1 | -1): Shape[] =>
  Array.from({ length: count }, (_, i) => {
    const x = from + i * 18
    return {
      points: [x, way * -7, x + 17, way * -7, x + 9, way * 14],
      colors: ["#ffffff"],
      isSharp: true,
      light: 1.05,
      outer: 3.4,
    }
  })

const thirds = (x: number) => Math.floor(x / 45)

/** Its eye, with the red of it looking this way. */
const eye = (white: Shape["points"], x: number, y: number, big = 1): Glass => [
  { points: ellipse(0, 0, 17, 18, 12), colors: ["#ffcf4a"], light: 1.1 },
  { points: white, colors: ["#fff8e0"], light: 1.25, outer: 2.6 },
  {
    points: ellipse(x, y, 5 * big, 5.6 * big, 10),
    colors: ["#c01838"],
    light: 1.1,
    outer: 2,
  },
]

/** A book that has grown teeth, and flies with its own pages. */
export const biter: FoeGlass = {
  scale: 0.46,
  trick: ["tongue"],
  parts: {
    body: { at: [-28, -52] },
    farWing: {
      on: "body",
      at: [2, -8],
      glass: pages(-2, -1.1, 3, 72),
      late: 0.5,
      points: -1.8,
    },
    nearWing: {
      on: "body",
      at: [-4, -6],
      glass: pages(-2.9, -1.75, 5, 68),
      late: 0.5,
      points: -2.4,
    },
    gullet: {
      on: "body",
      glass: [
        {
          points: [0, 0, 60, -36, 104, -56, 96, 0, 104, 56, 60, 36],
          colors: ["#5a1450"],
          light: 0.45,
        },
      ],
    },
    tongue: {
      on: "body",
      at: [16, 2],
      late: 0.25,
      bends: [0, -0.1, 0.08, 0.16],
      glass: [
        {
          points: [0, -9, 36, -12, 76, -10, 92, 0, 76, 10, 36, 11, 0, 8],
          colors: ["#ff4a5e"],
          cut: (_, y) => (y < 0 ? 0 : 1),
          inner: 2.4,
          outer: 4,
          light: 1.05,
        },
      ],
    },
    lower: {
      on: "body",
      at: [0, 6],
      glass: [
        ...teeth(36, 4, -1),
        {
          points: [-6, 10, 6, 2, 126, 4, 130, 24, 8, 26],
          colors: [ROSE],
          isSharp: true,
          cut: thirds,
        },
        {
          points: [110, 1, 131, 2, 134, 27, 112, 27],
          colors: [GOLD],
          isSharp: true,
          light: 1.05,
          outer: 4,
        },
      ],
    },
    upper: {
      on: "body",
      at: [0, -6],
      glass: [
        ...teeth(28, 5, 1),
        {
          points: [-6, -10, 8, -30, 128, -28, 130, -4, 6, -2],
          colors: [ROSE],
          isSharp: true,
          cut: thirds,
        },
        {
          points: [110, -31, 134, -31, 135, -1, 112, -2],
          colors: [GOLD],
          isSharp: true,
          light: 1.05,
          outer: 4,
        },
      ],
    },
    eye: {
      on: "upper",
      at: [72, -32],
      blinks: true,
      looks: {
        idle: eye(ellipse(2, 1, 10, 11, 12), 5, 2),
        windup: eye(ellipse(1, 0, 13, 14, 12), 4, 0, 0.75),
        strike: eye([-13, -8, 14, 4, 11, 11, -2, 13, -12, 7], 4, 6),
        rest: eye([-12, 2, 12, 2, 8, 12, -8, 12], 0, 7),
      },
    },
    spine: {
      on: "body",
      glass: [
        {
          points: [10, -32, -14, -28, -24, 0, -14, 28, 10, 32, 18, 0],
          colors: [DEEP_ROSE],
          cut: (_, y) => Math.floor((y + 10) / 20),
        },
      ],
    },
  },
  poses: {
    idle: {
      pose: {
        upper: { turn: -0.15 },
        lower: { turn: 0.13 },
        gullet: { tall: -0.74 },
        tongue: { wide: -0.25 },
      },
    },
    // It rears up, and shows all of its teeth.
    windup: {
      pose: {
        body: { x: -9, turn: -0.05 },
        upper: { turn: -0.26 },
        lower: { turn: 0.25 },
        gullet: { tall: -0.35 },
        nearWing: { turn: 0.55 },
        farWing: { turn: 0.5 },
        eye: { wide: 0.2, tall: 0.2 },
      },
      steps: 34,
      ease: creep,
    },
    strike: {
      pose: {
        body: { x: -9, turn: 0.02, wide: 0.1, tall: -0.1 },
        upper: { turn: -0.17 },
        lower: { turn: 0.13 },
        gullet: { tall: -0.55 },
        tongue: { wide: -0.1 },
        nearWing: { turn: -0.35, wide: -0.1 },
        farWing: { turn: -0.4 },
      },
      steps: 5,
    },
    // It hangs in the air with its mouth full of nothing.
    rest: {
      pose: {
        body: { turn: 0.02, x: -13 },
        upper: { turn: -0.06 },
        lower: { turn: 0.1 },
        gullet: { tall: -0.9 },
        nearWing: { turn: -0.3, tall: -0.12 },
        farWing: { turn: -0.3 },
      },
      steps: 16,
      ease: easeIn,
    },
  },
  stirs({ foe, time, ahead }) {
    const { mood } = foe
    const flap = Math.sin(time * (mood === "windup" ? 0.75 : 0.34))
    const calm = mood === "idle" ? 1 : 0.2
    const chew = Math.sin(time * 0.17) * 0.07 * calm
    // It snaps as it flies.
    const snap = mood === "strike" ? Math.sin(foe.moodSteps * 0.5) * 0.15 : 0
    const isAiming = mood === "windup" || mood === "strike"
    const aim = isAiming ? Math.atan2(foe.aimY, Math.abs(foe.aimX) || 1) : 0
    return {
      body: {
        y: Math.sin(time * 0.17 + 1) * 5 * calm,
        turn: aim * 0.1 + ahead * 0.012 * calm,
      },
      nearWing: { turn: flap * (mood === "rest" ? 0.12 : 0.34) },
      farWing: { turn: -flap * (mood === "rest" ? 0.1 : 0.3) },
      upper: { turn: chew + snap },
      lower: { turn: -chew - snap },
      gullet: { tall: -snap * 1.4 - chew * 2 },
    }
  },
  splinters: [ROSE, PAPER[0], DEEP_ROSE, GOLD, "#ffffff"],
}
