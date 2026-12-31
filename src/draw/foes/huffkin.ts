import type { Foe } from "@/src/sim/foes/foe"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const PLUM = ["#a04ab0", "#8a3a9e", "#b45cc0", "#7c3494"]
const OAK = ["#e0923e", "#c97a30", "#f0a850"]
const BRASS = ["#ffcf4a", "#ffb93a", "#ffe08a"]
const TIN = ["#b9d8ec", "#98bfe0", "#d8ecf6"]
const IRON = ["#5f78b8", "#7a94d0", "#4c62a0"]
const TEAL = "#2fa8a8"
const CREAM = "#fff0c4"
const LEAD = { outer: 6.5 }

const SCALE = 0.68
/** How tall his leather is when he has just let out his breath. */
const LEATHER = 84
/** His height in the rules when he stands and is neither pressed nor lifted. */
const STANDING = 130

/** Leather in three folds, that goes up from its board. */
const leather: Glass = [
  {
    points: [
      -80, 4, -101, -13, -84, -28, -106, -42, -86, -57, -100, -71, -78, -86, 78,
      -86, 100, -71, 86, -57, 106, -42, 84, -28, 101, -13, 80, 4,
    ],
    colors: PLUM,
    cut: (x, y) => Math.floor((y + 86) / 29) * 20 + Math.floor((x + 108) / 54),
    outer: 7.5,
  },
  ...[-28, -57].map((y) => ({
    points: limb([-88, y - 1, 0, y + 7, 88, y - 1], [4.5, 5.5, 4.5]),
    colors: BRASS,
    cut: (x: number) => Math.floor((x + 90) / 45),
    light: 1.05,
    outer: 3,
  })),
]

/** A board of old oak, with a brass stud wherever the leather is nailed to it. */
const board: Glass = [
  {
    points: [-92, -12, 0, -9, 92, -12, 106, 0, 92, 14, 0, 18, -92, 14, -106, 0],
    colors: OAK,
    cut: (x) => Math.floor((x + 160) / 107),
    ...LEAD,
  },
  ...[-72, -24, 24, 72].map((x) =>
    disc(x, 2, 6, 6, BRASS[0], { light: 1.3, outer: 2.6 }),
  ),
]

/** What presses the wind out of him. He thinks of it as a hat. */
const weight: Glass = [
  {
    points: [-12, -22, -16, -33, 0, -41, 16, -33, 12, -22, 6, -28, -6, -28],
    colors: [BRASS[0]],
    outer: 4,
  },
  {
    points: [-46, 4, -30, -26, 30, -26, 46, 4],
    isSharp: true,
    colors: IRON,
    cut: (x) => Math.floor((x + 48) / 32),
    ...LEAD,
  },
]

const boot: Glass = [
  {
    points: [-15, -30, 13, -30, 15, -12, 32, -8, 34, 2, 0, 4, -17, 2, -17, -14],
    colors: [TEAL, "#248a94"],
    cut: (_, y) => (y < -13 ? 0 : 1),
    ...LEAD,
  },
]

const arm: Glass = [
  {
    points: limb([-3, 0, 6, 10, 9, 20], [10, 11, 9]),
    colors: [PLUM[2]],
    ...LEAD,
  },
  disc(10, 30, 16, 15, CREAM, { cut: (x) => (x < 7 ? 0 : 1), ...LEAD }),
]

/** Out of this comes all that he has to say. */
const nozzle: Glass = [
  {
    points: [
      -12, -26, 14, -21, 40, -13, 52, -12, 60, -24, 72, -21, 74, 0, 72, 21, 60,
      24, 52, 12, 40, 13, 14, 21, -12, 26,
    ],
    colors: BRASS,
    cut: (x) => (x < 14 ? 0 : x < 52 ? 1 : 2),
    ...LEAD,
  },
]

/** Half of his moustache. */
const whisker = (way: 1 | -1): Glass => [
  {
    points: [0, -8, 20, -10, 40, 2, 54, -4, 50, 12, 32, 20, 12, 13, 0, 7].map(
      (value, i) => (i % 2 ? value : value * way),
    ),
    colors: [CREAM, "#ffe2a0"],
    cut: (x) => (Math.abs(x) < 24 ? 0 : 1),
    light: 1.1,
    outer: 5,
  },
]

const brow = (way: 1 | -1): Glass => [
  {
    points: [-22, 6, -18, -5, 0, -11, 20, -4, 22, 5, 0, 2].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [CREAM],
    light: 1.1,
    outer: 4,
  },
]

const EYES = {
  at: [
    [-14, 0],
    [42, 0],
  ],
  size: 23,
} as const

const mouth = (wide: number, tall: number): Glass => [
  {
    points: ellipse(0, 0, wide, tall),
    colors: [NIGHT],
    light: 0.4,
    outer: 4,
  },
  disc(0, tall * 0.55, wide * 0.6, tall * 0.35, "#ff9ab0", { outer: 0 }),
]

/** What was left of her. It has a point at the end. */
const pipe: Glass = [
  {
    points: [-30, -112, 30, -112, 31, -44, 10, -2, -10, -2, -31, -44],
    isSharp: true,
    colors: TIN,
    cut: (x, y) => (y < -44 ? 0 : 3) + Math.floor((x + 32) / 22),
    ...LEAD,
  },
  {
    points: limb([-32, -46, 0, -42, 32, -46], [6, 6, 6]),
    colors: [BRASS[0]],
    outer: 4,
  },
]

const tiara: Glass = [
  {
    points: [-26, 4, -32, -20, -15, -8, 0, -28, 15, -8, 32, -20, 26, 4, 0, 8],
    isSharp: true,
    colors: BRASS,
    cut: (x) => Math.floor((x + 32) / 21),
    light: 1.2,
    outer: 5,
  },
  disc(0, -8, 5, 6, "#aef8ea", { light: 1.4, outer: 2 }),
]

/** Drawn out by this part, or pressed together, with what lies on top of him. */
const drawnOut = (part: number) => ({
  leather: { tall: part, wide: part * -0.02 },
  lid: { y: -LEATHER * part },
})

/** Where his breath is in the times at which the rules let some of it out. */
const pumping = (steps: number, every: number, deep: number) => {
  const since = (steps - 1) % every
  // All at once out, and then slowly in again.
  return since < 5
    ? -deep * (since / 5)
    : -deep + deep * 1.35 * ((since - 5) / (every - 5)) ** 1.6
}

const HOP_FEET = 86
const isOnPipe = ({ attack, height }: Foe) =>
  attack === "pogo" && height > STANDING

const ENTRANCE = { lies: 34, fills: 82 }
/** He lies flat, and fills himself up in three gulps. */
const entering = (steps: number) => {
  const { lies, fills } = ENTRANCE
  const part = Math.max(0, Math.min(1, (steps - lies) / (fills - lies)))
  const gulp = Math.floor(part * 3) / 3 + easeOut((part * 3) % 1) / 3
  return part === 1
    ? Math.sin((steps - fills) * 0.4) * 0.08 * Math.exp(-(steps - fills) / 14)
    : -0.72 + 0.72 * gulp
}

/** A fat old bellows with a weight for a hat, and a nozzle for a nose. */
export const huffkin: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  trick: ["nozzle"],
  parts: {
    pipe: { glass: pipe },
    backBoot: { at: [-46, 0], glass: boot },
    frontBoot: { at: [38, 0], glass: boot },
    body: { at: [0, -42] },
    backArm: { on: "body", at: [-82, -34], glass: arm },
    leather: { on: "body", at: [0, -8], glass: leather },
    lid: { on: "body", at: [0, -8 - LEATHER], glass: board },
    weight: { on: "lid", at: [-6, -9], hops: 0.15, glass: weight },
    tiara: { on: "lid", at: [54, -14], hops: 0.2, glass: tiara },
    base: { on: "body", at: [0, 2], glass: board },
    face: { on: "leather", at: [25, -49] },
    mouth: {
      on: "face",
      at: [4, 42],
      looks: {
        idle: mouth(15, 5),
        windup: mouth(11, 7),
        strike: mouth(24, 13),
        rest: mouth(17, 10),
        "rest quarrel": mouth(24, 14),
      },
    },
    eyes: {
      on: "face",
      at: [0, -8],
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        "idle encore": eyes(EYES, "shut"),
        "idle grief": eyes({ ...EYES, rage: NIGHT }, "wide"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "tired"),
        "rest barge": eyes(EYES, "dazed"),
        "rest flat": eyes(EYES, "dazed"),
        "rest quarrel": eyes({ ...EYES, rage: NIGHT }, "angry"),
      },
    },
    backBrow: { on: "face", at: [-18, -32], glass: brow(1) },
    frontBrow: { on: "face", at: [48, -32], glass: brow(-1) },
    backWhisker: { on: "face", at: [10, 32], late: 0.2, glass: whisker(-1) },
    nozzle: { on: "face", at: [14, 16], glass: nozzle },
    frontWhisker: { on: "face", at: [12, 32], late: 0.2, glass: whisker(1) },
    frontArm: { on: "body", at: [62, -24], glass: arm },
  },
  poses: {
    idle: { pose: {}, steps: 18 },
    // He draws his head in, and scrapes the floor.
    "windup barge": {
      pose: {
        all: { x: -6, turn: -0.05 },
        nozzle: { wide: -0.25 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
        backArm: { turn: 0.9 },
        frontArm: { turn: -0.9 },
        frontWhisker: { turn: -0.3 },
      },
      steps: 18,
      ease: overshoot,
    },
    "strike barge": {
      pose: {
        all: { turn: 0.05, x: -4 },
        nozzle: { wide: 0.05 },
        backBrow: { turn: 0.35, y: 6 },
        frontBrow: { turn: -0.35, y: 6 },
        backArm: { turn: 1.5 },
        frontArm: { turn: 0.7 },
        backWhisker: { turn: 0.4 },
        frontWhisker: { turn: -2.4 },
      },
      steps: 4,
    },
    "rest barge": {
      pose: {
        all: { turn: -0.05 },
        nozzle: { wide: -0.5, tall: 0.2 },
        backBrow: { turn: -0.3, y: -6 },
        frontBrow: { turn: 0.3, y: -6 },
        backArm: { turn: 0.2 },
        frontArm: { turn: -0.2 },
      },
      steps: 9,
      ease: overshoot,
    },
    "windup puffs": {
      pose: {
        nozzle: { turn: -0.3, wide: -0.1, tall: 0.25 },
        mouth: { wide: -0.3 },
        backBrow: { y: -7 },
        frontBrow: { y: -7 },
        backArm: { turn: 1 },
        frontArm: { turn: -1.3 },
      },
      steps: 34,
    },
    "strike puffs": {
      pose: {
        nozzle: { wide: 0.1 },
        backBrow: { turn: 0.3, y: 4 },
        frontBrow: { turn: -0.3, y: 4 },
        frontWhisker: { turn: -0.7 },
        backWhisker: { turn: 0.7 },
        frontArm: { turn: 0.4 },
      },
      steps: 4,
    },
    "windup chord": {
      pose: {
        nozzle: { turn: -0.35 },
        backArm: { turn: 2 },
        frontArm: { turn: -2 },
        backBrow: { y: -7 },
        frontBrow: { y: -7 },
      },
      steps: 26,
    },
    "strike chord": {
      pose: {
        nozzle: { turn: -0.1 },
        backArm: { turn: 0.6 },
        frontArm: { turn: -0.6 },
        frontWhisker: { turn: -0.5 },
        backWhisker: { turn: 0.5 },
        backBrow: { turn: 0.3, y: 3 },
        frontBrow: { turn: -0.3, y: 3 },
      },
      steps: 4,
    },
    "windup skylark": {
      pose: {
        nozzle: { turn: 0.15, wide: -0.2 },
        backArm: { turn: 1.4 },
        frontArm: { turn: -1.4 },
        backBrow: { turn: 0.35, y: 5 },
        frontBrow: { turn: -0.35, y: 5 },
      },
      steps: 20,
    },
    "strike skylark": {
      pose: {
        nozzle: { turn: -0.5 },
        backArm: { turn: 2 },
        frontArm: { turn: -2 },
      },
      steps: 2,
    },
    "windup pogo": {
      pose: {
        nozzle: { turn: -0.2 },
        backArm: { turn: 0.5 },
        frontArm: { turn: 0.5 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
      },
      steps: 14,
    },
    "strike pogo": {
      pose: {
        backArm: { turn: 0.5 },
        frontArm: { turn: 0.5 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        nozzle: { turn: 0.45, wide: -0.12 },
        backArm: { turn: 0.15 },
        frontArm: { turn: -0.1 },
        backBrow: { turn: -0.35, y: 3 },
        frontBrow: { turn: 0.35, y: 3 },
      },
      steps: 16,
    },
    // Up on his toes, as she is so much taller.
    "rest quarrel": {
      pose: {
        nozzle: { turn: -0.55 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
        backArm: { turn: 1.1 },
        frontArm: { turn: -1.6 },
      },
      steps: 8,
      ease: overshoot,
    },
    // It is over, and at last they are in tune.
    "idle encore": {
      pose: {
        nozzle: { turn: -0.2 },
        backBrow: { y: -5 },
        frontBrow: { y: -5 },
      },
      steps: 10,
    },
    "idle grief": {
      pose: {
        nozzle: { turn: 0.5 },
        backBrow: { turn: -0.5, y: -8 },
        frontBrow: { turn: 0.5, y: -8 },
      },
      steps: 14,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, attack, moodSteps, isAlone } = foe
    const look = `${mood} ${attack}`
    const isUp = isOnPipe(foe)
    const feet = isUp ? -HOP_FEET : 0
    const pace = walked / (mood === "strike" ? 24 : 9)
    const isWalking = mood === "idle" || look === "strike barge"
    const shout = Math.sin(time * 0.7)
    const breath = (() => {
      switch (look) {
        case "idle entrance":
          return entering(moodSteps)
        case "idle encore":
          return Math.sin(moodSteps * 0.1) * 0.13
        case "idle grief":
          // One long sigh, and then he pulls himself together.
          return moodSteps < 76
            ? -0.4 * Math.min(1, moodSteps / 40)
            : -0.4 + 0.44 * easeOut(Math.min(1, (moodSteps - 76) / 18))
        case "windup puffs":
        case "windup chord":
          return 0.09 * Math.min(1, moodSteps / 34)
        case "strike puffs":
          return moodSteps < 58 ? pumping(moodSteps, 19, 0.3) : -0.2
        case "strike chord":
          return pumping(moodSteps, 52, 0.42)
        case "windup skylark":
          return (foe.height - STANDING) / SCALE / LEATHER
        case "strike skylark":
          return 0.12
        case "strike pogo":
          return foe.isGrounded ? -0.2 : 0.06
        case "rest quarrel":
          return Math.sin(time * 0.35) * 0.07 + 0.03
        case "windup barge":
          return -0.12
        case "strike barge":
          return Math.sin(pace * 2) * 0.05
      }
      if (mood === "rest") return -0.28 + Math.sin(time * 0.16) * 0.08
      return Math.sin(time * 0.07) * 0.03
    })()
    const stretched = drawnOut(breath)
    const scrape = look === "windup barge" ? Math.sin(moodSteps * 0.45) : 0
    const isShouting = attack === "quarrel"
    const lift = (at: number) =>
      isWalking && !isUp ? Math.min(0, Math.sin(pace + at)) * 13 : 0
    return {
      ...stretched,
      pipe: { wide: isUp ? 0 : -1, tall: isUp ? 0 : -1 },
      tiara: { wide: isAlone ? 0 : -1, tall: isAlone ? 0 : -1, turn: 0.18 },
      weight: { x: isAlone ? -26 : 0 },
      body: {
        y: feet + (isWalking ? -Math.abs(Math.cos(pace)) * 3 : 0),
        turn: isWalking ? Math.sin(pace) * 0.03 : 0,
      },
      backBoot: {
        x: isUp ? 24 : isWalking ? Math.cos(pace) * 10 : 0,
        y: feet + lift(0),
      },
      frontBoot: {
        x: isUp ? -26 : (isWalking ? -Math.cos(pace) * 10 : 0) - scrape * 13,
        y: feet + lift(Math.PI) - Math.max(0, scrape) * 7,
      },
      frontArm: {
        turn: isShouting ? shout * 0.5 : Math.sin(time * 0.07) * 0.06,
      },
      backArm: { turn: isShouting ? -shout * 0.3 : 0 },
      nozzle: { turn: isShouting ? shout * 0.12 : 0 },
      mouth: { tall: isShouting ? shout * 0.4 : 0 },
    }
  },
  splinters: [PLUM[0], BRASS[0], OAK[0], PLUM[2], CREAM, TEAL],
}
