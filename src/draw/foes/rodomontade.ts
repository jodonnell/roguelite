import { between, line, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, flipped, limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const GREEN = "#34b89a"
const GREEN_DEEP = "#173a7c"
const GREEN_HIGH = "#d0ffd0"
const BRASS = "#f0a03a"
const BRASS_DEEP = "#7a2a4c"
const BRASS_HIGH = "#fff0a8"
const SOOTY = "#7a6aa0"
const NIGHT = "#150c30"

const green = { deep: GREEN_DEEP, high: GREEN_HIGH }
const brass = { deep: BRASS_DEEP, high: BRASS_HIGH }

/** How far it is from one joint of its neck to the next, and what of that slides in. */
const PIECE = 54
const PULLED_IN = 52

/** One piece of its neck, from 0, 0 upwards, with a collar at its upper end. */
const piece = (half: number): Glass => [
  {
    points: [-half, -5, -half, -PIECE, half, -PIECE, half, -5],
    colors: [GREEN],
    isSharp: true,
    light: 1.08,
    outer: 6,
    painted: {
      ...green,
      round: 8,
      grain: Math.PI / 2,
      strokes: [line([-half + 3, -22, half - 3, -22], 3, { strength: 0.5 })],
    },
  },
  {
    points: ellipse(0, -PIECE + 2, half + 6, 7, 14),
    colors: [BRASS],
    light: 1.2,
    outer: 5,
    painted: { ...brass, round: 6 },
  },
]

/** The sheet of copper that it is fixed to the ridge with, or its gown. */
const gown: Glass = [
  {
    points: [
      -46, 0, -38, -22, -24, -46, -19, -64, 0, -58, 19, -64, 24, -46, 38, -22,
      46, 0, 22, -5, 0, 0, -22, -5,
    ],
    colors: [GREEN],
    light: 1.04,
    outer: 7,
    painted: {
      ...green,
      round: 20,
      hatch: 0.1,
      grain: Math.PI / 2,
      strokes: [
        ...between(
          [-16, -58, -20, -32, -28, -4],
          [16, -58, 20, -32, 28, -4],
          3,
          (points) => line(points, 4, { strength: 0.7 }),
        ),
        wash([-22, -58, 0, -50, 22, -58], 12, 0.5),
      ],
    },
  },
]

/** A ball with a spike, which is as high as anybody gets. */
const ball = (color: string, deep: string, high: string): Glass => [
  {
    points: [-7, -24, -5, -34, 0, -42, 5, -34, 7, -24],
    colors: [color],
    isSharp: true,
    light: 1.3,
    outer: 5.5,
    painted: { deep, high, round: 5 },
  },
  {
    points: ellipse(0, 0, 32, 30, 28),
    colors: [color],
    light: 1.15,
    outer: 7,
    painted: {
      deep,
      high,
      round: 24,
      strokes: [spot(round(15, -19, 7, 4), "#ffffff", { strength: 0.8 })],
    },
  },
]

const EYES = {
  at: [
    [-5, -5],
    [18, -5],
  ],
  size: [10, 9],
  color: "#d8fff0",
  high: "#ffffff",
  dark: NIGHT,
} as const

const dark = (points: readonly number[]): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.5,
  outer: NO_LEAD,
  painted: {},
})
const smirk = dark([-4, 13, 7, 16, 21, 8, 19, 14, 8, 21, -3, 17])
/** Teeth that chatter. */
const chatter = dark([
  -7, 14, -1, 11, 5, 15, 11, 11, 17, 15, 23, 11, 23, 16, 17, 20, 11, 16, 5, 20,
  -1, 16, -6, 19,
])
const gasp = disc(7, 15, 8, 8, NIGHT, {
  light: 0.5,
  outer: NO_LEAD,
  painted: {},
})

/** Elbow out, and hand on hip. It points down. */
const arm: Glass = [
  {
    points: limb([0, 0, 22, 13, 4, 31], [7.5, 7, 8]),
    colors: [BRASS],
    light: 1.1,
    outer: 5.5,
    painted: { ...brass, round: 6 },
  },
]

/** Its head sits on its own shoulders, and both hands are over it. */
const ducked = {
  neckB: { y: PULLED_IN },
  neckC: { y: PULLED_IN },
  // Its eyes look out over its collar.
  head: { y: PULLED_IN - 16 },
  gown: { wide: 0.04, tall: 0.04 },
  nearArm: { turn: 2.3, x: 2, y: 4 },
  farArm: { turn: -2.3, x: -2, y: 4 },
}

/** A lightning rod: all neck, with its nose up where the weather is. */
export const rodomontade: FoeGlass = {
  scale: 1,
  trick: ["neckC"],
  // Of metal, from top to toe.
  gives: 0.35,
  parts: {
    neckA: { at: [0, -44], late: 0.02, glass: piece(13) },
    neckB: {
      on: "neckA",
      at: [0, -PIECE],
      late: 0.05,
      glass: piece(10.5),
    },
    neckC: {
      on: "neckB",
      at: [0, -PIECE],
      late: 0.08,
      glass: piece(8),
    },
    head: {
      nods: 0.08,
      on: "neckC",
      at: [0, -PIECE],
      late: 0.05,
      looks: {
        idle: ball(BRASS, BRASS_DEEP, BRASS_HIGH),
        "strike struck": ball("#fff0a8", BRASS, "#ffffff"),
        "rest struck": ball(SOOTY, "#2c1a5a", "#e0c8f0"),
      },
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: lamps(EYES, "sly"),
        windup: lamps(EYES, "wide", true),
        "windup startled": lamps(EYES, "wide", true),
        strike: lamps(EYES, "shut"),
        "strike struck": lamps(EYES, "wide"),
        rest: lamps(EYES, "sly"),
        "rest struck": lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "head",
      looks: {
        idle: [smirk],
        windup: [chatter],
        "windup startled": [gasp],
        strike: [chatter],
        "strike struck": [chatter],
        rest: [smirk],
        "rest struck": [gasp],
      },
    },
    gown: { glass: gown },
    farArm: { at: [19, -54], glass: arm },
    // From the other side, and seen from behind it: the same arm turned over.
    nearArm: {
      at: [-19, -54],
      glass: arm.map((shape) => ({ ...shape, points: flipped(shape.points) })),
    },
  },
  poses: {
    // It looks down on all others.
    idle: { pose: { head: { turn: 0.1 }, neckA: { turn: -0.02 } } },
    windup: { pose: ducked, steps: 7, ease: easeOut },
    "windup startled": {
      pose: {
        neckA: { tall: 0.03 },
        nearArm: { turn: 1.5 },
        farArm: { turn: -1.5 },
        head: { y: -2 },
      },
      steps: 7,
      ease: overshoot,
    },
    strike: { pose: ducked, steps: 4 },
    "strike struck": {
      pose: {
        nearArm: { turn: 1.9 },
        farArm: { turn: -1.9 },
        head: { wide: 0.08, tall: 0.05 },
      },
      steps: 2,
    },
    // It was never afraid.
    rest: {
      pose: { head: { turn: -0.16 }, neckA: { turn: 0.03 } },
      steps: 18,
      ease: overshoot,
    },
    // Its neck has gone soft.
    "rest struck": {
      pose: {
        neckA: { turn: -0.2, y: 6 },
        neckB: { turn: 0.26, y: 24 },
        neckC: { turn: 0.24, y: 26 },
        head: { turn: 0.55, y: 14 },
        nearArm: { turn: -0.5 },
        farArm: { turn: 0.5 },
        gown: { wide: 0.05, tall: -0.05 },
      },
      steps: 18,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }) {
    const isStruck = attack === "struck"
    const isProud = mood === "idle" || (mood === "rest" && !isStruck)
    // So long a neck sways in the wind, and later the higher up.
    const sway = (after: number) =>
      isProud ? Math.sin(time * 0.045 - after) * 0.018 : 0
    const hobble = mood === "idle" ? Math.sin(walked * 0.13) : 0
    const fright = mood === "windup" || mood === "strike" ? 1 : 0
    const jolt = mood === "strike" && isStruck ? Math.sin(moodSteps * 2.4) : 0
    const limp = mood === "rest" && isStruck ? Math.sin(time * 0.09) * 0.07 : 0
    return {
      neckA: { turn: sway(0) + hobble * 0.012 + jolt * 0.05 },
      neckB: { turn: sway(0.6) - jolt * 0.16 + limp },
      neckC: { turn: sway(1.2) + jolt * 0.2 + limp },
      head: { x: fright * Math.sin(time * 1.5) * 1.6, turn: -sway(0) * 2 },
      gown: { turn: hobble * 0.03 },
      // It swells with every word.
      nearArm: { turn: sway(0) * 7 + jolt * 0.2 },
      farArm: { turn: -sway(0) * 7 + jolt * 0.2 },
    }
  },
  glow: { color: "#2a8a8a", floor: "#8ae8c0" },
  splinters: [GREEN, BRASS, BRASS_HIGH, GREEN_HIGH],
}
