import { between, line, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, flipped, limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const COPPER = "#e27a38"
const COPPER_HIGH = "#ffd08a"
const COPPER_DEEP = "#6e2254"
const GLASS = "#4cc0c8"
const GLASS_HIGH = "#c8ffe8"
const GLASS_DEEP = "#1c3a86"
const SOOTY = "#8a78b8"
const NIGHT = "#150c30"

const copper = { deep: COPPER_DEEP, high: COPPER_HIGH }

/** How long each piece of its rod is, and how much of that goes into the next. */
const PIECE = 52
const PULLED_IN = 46

/** One piece of the rod, from 0, 0 upwards, with a collar at its foot. */
const piece = (half: number, end: number): Glass => [
  {
    points: [-half, 4, -half, -PIECE, half, -PIECE, half, 4],
    colors: [COPPER],
    isSharp: true,
    light: 0.98,
    outer: 4.5,
    painted: {
      ...copper,
      round: 5,
      grain: Math.PI / 2,
      strokes: [
        line([half * 0.3, 0, half * 0.3, -PIECE + 4], 2.6, { paint: "light" }),
      ],
    },
  },
  {
    points: ellipse(0, -PIECE, end, 5, 14),
    colors: [COPPER],
    light: 1.15,
    outer: 4,
    painted: { ...copper, round: 5 },
  },
]

/** The last piece ends in a point, and is very proud of that. */
const point: Glass = [
  {
    points: [-4, 4, -4, -26, -7, -32, 0, -62, 7, -32, 4, -26, 4, 4],
    colors: [COPPER_HIGH],
    isSharp: true,
    light: 1.4,
    outer: 4.5,
    painted: { deep: COPPER, high: "#fffbe0", round: 5 },
  },
]

/** The slate that it is bolted to, or its cloak, if one asks it. */
const skirt: Glass = [
  {
    points: [
      -53, 0, -47, -24, -31, -52, -25, -70, 0, -62, 25, -70, 31, -52, 47, -24,
      53, 0, 27, -6, 0, 0, -27, -6,
    ],
    colors: [COPPER],
    light: 0.95,
    outer: 6,
    painted: {
      ...copper,
      round: 22,
      hatch: 0.12,
      grain: Math.PI / 2,
      strokes: [
        ...between(
          [-24, -64, -30, -36, -40, -4],
          [24, -64, 30, -36, 40, -4],
          5,
          (points) => line(points, 4, { strength: 0.75 }),
        ),
        // What the rain has made of it.
        wash([-46, -8, -20, -12, 0, -6, 22, -12, 46, -8], 13, 0.75, GLASS),
        wash([-28, -62, 0, -54, 28, -62], 12, 0.5),
      ],
    },
  },
]

const ball = (color: string, deep: string, high: string): Glass => [
  {
    points: ellipse(0, 0, 41, 39, 28),
    colors: [color],
    light: 1.02,
    outer: 6,
    painted: {
      deep,
      high,
      round: 28,
      hatch: 0.08,
      strokes: [
        spot(round(20, -23, 9, 5), "#ffffff", { strength: 0.8 }),
        wash([-32, 16, -12, 32, 14, 33], 9, 0.4, "#b8a0ff"),
      ],
    },
  },
]

const EYES = {
  at: [
    [-8, -4],
    [22, -4],
  ],
  size: [12, 11],
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const

const dark = (points: readonly number[]): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.5,
  outer: NO_LEAD,
  painted: {},
})
const smirk = dark([-6, 17, 8, 21, 25, 11, 23, 18, 10, 26, -4, 22])
/** Teeth that chatter. */
const chatter = dark([
  -8, 18, -1, 14, 6, 19, 13, 14, 20, 19, 27, 14, 27, 20, 20, 25, 13, 20, 6, 25,
  -1, 20, -7, 24,
])
const gasp = disc(8, 20, 9, 10, NIGHT, {
  light: 0.5,
  outer: NO_LEAD,
  painted: {},
})

/** Elbow out, and hand on hip. It points down. */
const arm: Glass = [
  {
    points: limb([0, 0, 25, 13, 4, 33], [7, 6.5, 8]),
    colors: [COPPER],
    light: 1,
    outer: 4.5,
    painted: { ...copper, round: 6 },
  },
]

const pulledIn = {
  rodA: { y: PULLED_IN },
  rodB: { y: PULLED_IN },
  rodC: { y: PULLED_IN + 4 },
}
const ducked = {
  ...pulledIn,
  head: { y: 20 },
  skirt: { wide: 0.05, tall: 0.04 },
  // Both hands over its head.
  nearArm: { turn: 2.55, x: 2, y: -2 },
  farArm: { turn: -2.55, x: -2, y: -2 },
}

/** A lightning rod: a ball of glass with a spike on it, and arms akimbo. */
export const rodomontade: FoeGlass = {
  scale: 0.6,
  trick: ["rodC"],
  parts: {
    head: {
      at: [0, -103],
      nods: 0.12,
      looks: {
        idle: ball(GLASS, GLASS_DEEP, GLASS_HIGH),
        "strike struck": ball("#fff0a8", GLASS, "#ffffff"),
        "rest struck": ball(SOOTY, "#2c1a5a", "#e0c8f0"),
      },
    },
    rodA: {
      on: "head",
      at: [0, -34],
      isBehind: true,
      late: 0.04,
      glass: piece(9, 13),
    },
    rodB: {
      on: "rodA",
      at: [0, -PIECE],
      isBehind: true,
      late: 0.08,
      glass: piece(6.5, 10),
    },
    rodC: {
      on: "rodB",
      at: [0, -PIECE],
      isBehind: true,
      late: 0.12,
      glass: point,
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
    skirt: { glass: skirt },
    farArm: { at: [25, -57], glass: arm },
    // From the other side, and seen from behind it: the same arm turned over.
    nearArm: {
      at: [-25, -57],
      glass: arm.map((shape) => ({
        ...shape,
        points: flipped(shape.points),
      })),
    },
  },
  poses: {
    // Its nose is in the air, as far as it has one.
    idle: { pose: { head: { turn: -0.1 }, rodA: { turn: 0.1 } } },
    windup: { pose: ducked, steps: 9, ease: easeOut },
    "windup startled": {
      pose: {
        rodA: { tall: 0.06 },
        rodB: { tall: 0.06 },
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
      pose: { head: { turn: -0.2, y: -2 }, rodA: { turn: 0.17 } },
      steps: 16,
      ease: overshoot,
    },
    "rest struck": {
      pose: {
        head: { turn: 0.1, x: -4, y: 9 },
        rodA: { turn: -0.05, y: 12 },
        rodB: { turn: 0.42, y: 8 },
        rodC: { turn: 1.75, y: 4 },
        nearArm: { turn: -0.5 },
        farArm: { turn: 0.5 },
        skirt: { wide: 0.05, tall: -0.05 },
      },
      steps: 16,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }) {
    const isStruck = attack === "struck"
    const isProud = mood === "idle" || (mood === "rest" && !isStruck)
    const sway = Math.sin(time * 0.045)
    const swells = Math.sin(time * 0.08)
    const hobble = mood === "idle" ? Math.sin(walked * 0.13) : 0
    const fright = mood === "windup" || mood === "strike" ? 1 : 0
    const jolt = mood === "strike" && isStruck ? Math.sin(moodSteps * 2.4) : 0
    return {
      head: {
        x: fright * Math.sin(time * 1.5) * 1.6 + jolt * 4,
        turn: isProud ? sway * 0.06 : 0,
        y: isProud ? -swells * 2.5 - Math.abs(hobble) * 3 : 0,
      },
      rodA: { turn: isProud ? -sway * 0.05 : 0 },
      skirt: {
        turn: hobble * 0.05,
        wide: isProud ? swells * 0.045 : 0,
        tall: isProud ? swells * 0.03 : 0,
      },
      rodB: { turn: jolt * 0.35 },
      rodC: { turn: jolt * -0.6 },
      // It swells with every word.
      nearArm: {
        turn: isProud ? sway * 0.12 + swells * 0.14 : fright * jolt * 0.2,
      },
      farArm: {
        turn: isProud ? -sway * 0.12 - swells * 0.14 : fright * jolt * 0.2,
      },
    }
  },
  glow: { color: "#3aa8c0", floor: "#ffb070" },
  splinters: [COPPER, COPPER_HIGH, GLASS, GLASS_HIGH],
}
