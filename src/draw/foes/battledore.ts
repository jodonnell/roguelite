import { strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import { chick } from "./chick"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const ORANGE = "#f58a35"
const HONEY = "#ffb04a"
const GUT = "#fff0c4"
const BERRY = "#a070ff"
const SKY = "#8fd8ff"

const EYES = {
  at: [
    [-16, -8],
    [18, -8],
  ],
  size: 14,
} as const

const feathers = (from: number, to: number, long: number): Glass =>
  [0, 1, 2].map((i) => {
    const way = from + ((to - from) * i) / 2
    const far = long * (1 - 0.13 * i)
    const at = (part: number) => [
      Math.cos(way) * far * part,
      Math.sin(way) * far * part,
    ]
    return {
      points: limb(
        [...at(0), ...at(0.5), ...at(0.86), ...at(1)],
        [5, 12, 12, 6],
      ),
      colors: [i % 2 ? SKY : "#c8efff"],
      light: 1.1,
      outer: 4,
    }
  })

const mouth = (a: number, b: number): Shape =>
  disc(2, 22, a, b, NIGHT, { light: 0.4, outer: 2.6 })

/** Lips pressed together: it knows what its face is about to do. */
const wince: Shape = {
  points: [-14, 20, -7, 26, 0, 19, 7, 26, 16, 19, 16, 25, 7, 32, 0, 25, -7, 32],
  colors: [NIGHT],
  isSharp: true,
  light: 0.4,
  outer: 1.6,
}

/** A racket that hits with its own face, and has never got used to it. */
export const battledore: FoeGlass = {
  scale: 0.57,
  parts: {
    racket: { at: [0, -8], late: 0.04 },
    farWing: {
      on: "racket",
      at: [8, -62],
      late: 0.4,
      points: -0.5,
      glass: feathers(-0.75, 0.15, 58),
    },
    nearWing: {
      on: "racket",
      at: [-8, -62],
      late: 0.4,
      points: Math.PI + 0.5,
      glass: feathers(Math.PI + 0.75, Math.PI - 0.15, 62),
    },
    handle: {
      on: "racket",
      glass: [
        {
          points: [-9, -62, 9, -62, 11, 4, -11, 4],
          colors: [BERRY, "#c49cff"],
          isSharp: true,
          cut: strips(0.95, 13),
        },
        disc(0, 5, 14, 8, HONEY),
      ],
    },
    tassel: {
      on: "racket",
      at: [0, 8],
      late: 0.6,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-5, 0, 5, 0, 8, 18, 0, 22, -8, 18],
          colors: [GUT],
          outer: 4,
        },
      ],
    },
    head: { on: "racket", at: [0, -112] },
    frame: {
      on: "head",
      glass: [
        {
          points: [-20, 44, 20, 44, 10, 64, -10, 64],
          colors: [ORANGE],
          isSharp: true,
        },
        {
          points: ellipse(0, 0, 53, 59, 28),
          colors: [ORANGE, HONEY],
          light: 1.25,
          outer: 6,
          cut: (x, y) =>
            Math.floor(((Math.atan2(y, x) + Math.PI) / Math.PI) * 6),
        },
        {
          points: ellipse(0, 0, 40, 46, 24),
          colors: [GUT, "#ffe2a0", "#fff8e0"],
          outer: 4,
          inner: 2.4,
          light: 1.4,
          cut: (x, y) =>
            Math.floor((x + 60) / 16) * 9 + Math.floor((y + 60) / 16),
        },
      ],
    },
    face: {
      on: "head",
      blinks: true,
      looks: {
        idle: [...eyes(EYES, "calm"), mouth(6, 4)],
        windup: [...eyes(EYES, "angry"), wince],
        strike: [...eyes(EYES, "shut"), wince],
        rest: [...eyes(EYES, "tired"), mouth(7, 5)],
        "windup return": [...eyes(EYES, "wide"), wince],
        "strike return": [...eyes(EYES, "shut"), wince],
        "rest missed": [...eyes(EYES, "dazed"), mouth(12, 10)],
      },
    },
    // It is held by the scruff, and is not looking forward to this.
    chick: {
      on: "racket",
      at: [48, -56],
      late: 0.2,
      glass: chick("calm"),
      isLost: true,
    },
  },
  poses: {
    idle: { pose: { racket: { turn: 0.08 } } },
    windup: {
      pose: {
        racket: { turn: -0.27, x: -6, y: 0 },
        head: { wide: 0.06, tall: 0.04 },
        chick: { x: 14, y: -8, turn: -0.4 },
      },
      steps: 42,
      ease: creep,
    },
    strike: {
      pose: {
        racket: { turn: 0.22, x: 0 },
        head: { wide: -0.1, tall: 0.02 },
        chick: { wide: -1, tall: -1 },
      },
      steps: 5,
    },
    "idle return": {
      pose: { racket: { turn: 0.05 }, chick: { wide: -1, tall: -1 } },
      steps: 9,
    },
    "idle missed": {
      pose: { racket: { turn: -0.3 }, chick: { wide: -1, tall: -1 } },
      steps: 4,
    },
    "windup return": {
      pose: {
        racket: { turn: -0.27, x: -6 },
        head: { wide: 0.08, tall: 0.05 },
        chick: { wide: -1, tall: -1 },
      },
      steps: 14,
      ease: easeOut,
    },
    rest: {
      pose: { racket: { turn: 0.22 }, chick: { wide: -1, tall: -1 } },
      steps: 12,
    },
    "rest missed": {
      pose: {
        racket: { turn: -0.3, tall: -0.08, wide: 0.06 },
        chick: { wide: -1, tall: -1 },
      },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, ahead }) {
    const isDazed = mood === "rest" && attack === "missed"
    const flap = Math.sin(time * (mood === "windup" ? 0.7 : 0.42))
    const wide = isDazed ? 0.08 : 0.45
    /** The strings still hum. */
    const hum = mood === "strike" ? Math.exp(-moodSteps / 5) : 0
    return {
      racket: {
        turn:
          (mood === "idle" ? Math.sin(time * 0.05) * 0.06 : 0) +
          (isDazed ? Math.sin(time * 0.1) * 0.06 : 0) +
          ahead * 0.01,
      },
      head: {
        wide: hum * Math.sin(moodSteps * 1.9) * 0.14,
        tall: -hum * Math.sin(moodSteps * 1.9) * 0.1,
      },
      nearWing: { turn: flap * wide + (isDazed ? -0.6 : 0) },
      farWing: { turn: -flap * wide + (isDazed ? 0.6 : 0) },
      // It would rather not.
      chick: {
        turn: Math.sin(time * 0.5) * 0.12,
        y: mood === "idle" ? Math.sin(time * 0.23) * 3 : 0,
      },
    }
  },
  splinters: [ORANGE, HONEY, GUT, BERRY, SKY],
}
