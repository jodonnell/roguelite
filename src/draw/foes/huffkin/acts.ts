import { clamp } from "@/src/sim/between"
import { BUMP_EVERY, FLAT_STEPS } from "@/src/sim/foes/duet"
import type { Foe } from "@/src/sim/foes/foe"
import {
  HICCUP_STEPS,
  huffkin,
  PUFFS_APART,
  PUMPS_APART,
  stepsLeft,
} from "@/src/sim/foes/huffkin"
import { type Ease, easeIn, easeOut, overshoot, swingOver } from "../../pose"
import { createSpring } from "../../spring"
import type { FoeGlass } from "../figure"
import { isEnding, selfOf } from "../lastBreath"
import type { EyeLook, MouthLook } from "./glass"

/*
 * How Huffkin acts. He is a pair of bellows, so all of it is breath: he draws it, holds
 * it, loses it, and has none left. Each attack is a row of moments, and each of these has
 * a pose for his face and his arms, and a shape for his leather. The leather follows on
 * springs, so it always comes a little late, and goes too far.
 */

export const SCALE = 0.82
/** How tall his leather is when he only stands there. */
export const LEATHER = 84

type Pose = FoeGlass["poses"][string]["pose"]

/** The shape of his leather, and how he carries all of it. */
type Shape = {
  /** Drawn out by this part of it, or pressed together. */
  tall: number
  /** Blown up to the sides, more than it is by being pressed. */
  wide: number
  /** How far the board on top is turned from the one below: ahead, or back. */
  bend: number
  /** How far all of him leans, from his feet, and is moved. */
  lean: number
  x: number
  y: number
}

type Act = Readonly<{
  /** The step that it begins at. Less than 0 is counted from the end. */
  from: number
  pose?: Pose
  steps?: number
  ease?: Ease
  shape?: Partial<Shape>
  /** How hard his leather is pulled there, and how soon it is quiet. */
  pull?: number
  calms?: number
  eyes?: EyeLook
  mouth?: MouthLook
}>

/** His sleeves and mittens: 0 hangs down, and more is further up and out. */
const arms = (
  back: number,
  backHand: number,
  front: number,
  frontHand: number,
  long = 0,
): Pose => ({
  backArm: { turn: back, tall: long },
  backHand: { turn: backHand },
  frontArm: { turn: -front, tall: long },
  frontHand: { turn: -frontHand },
})
/** More than 0 is angry, and less is sad. */
const brows = (turn: number, y = 0): Pose => ({
  backBrow: { turn, y },
  frontBrow: { turn: -turn, y },
})
const cheeks = (by: number): Pose => ({
  backCheek: { wide: by, tall: by * 0.9 },
  frontCheek: { wide: by, tall: by * 0.9 },
})
/** More than 0 stands up, and less hangs down. */
const whiskers = (turn: number, long = 0): Pose => ({
  backWhisker: { turn, wide: long },
  frontWhisker: { turn: -turn, wide: long },
})

/** He hiccups, and all of his moustache stands on end. It is the same before every blow. */
const BRISTLES = whiskers(0.5, 0.85)

const STANDS: Pose = {
  ...arms(0.95, -1.75, 0.95, -1.75),
  ...cheeks(-0.3),
}
const SLUMPS: Pose = {
  ...arms(0.5, 0.5, 0.6, 0.5),
  ...brows(-0.4, 3),
  ...cheeks(-0.45),
  ...whiskers(-0.45),
  nozzle: { turn: 0.5, wide: -0.14 },
}
/** His eyes go first, and all else of him after them. */
const STARTLED: Pose = {
  ...arms(0.9, 0.7, 0.9, 0.7),
  ...brows(-0.1, -15),
  ...cheeks(-0.3),
  ...whiskers(0.3),
}

/** Out of breath: he sinks, hangs there, and pulls himself together at the end. */
const wornOut = (sinks = 0): readonly Act[] => [
  {
    from: sinks,
    pose: SLUMPS,
    steps: 16,
    shape: { tall: -0.44, bend: 0.3, lean: 0.03 },
    pull: 0.1,
    calms: 0.8,
    eyes: "tired",
    mouth: "pant",
  },
  {
    from: -15,
    pose: { ...STANDS, ...brows(0.2, 2), ...whiskers(0.25) },
    steps: 14,
    ease: overshoot,
    shape: { tall: 0.16, bend: -0.16 },
    eyes: "shut",
    mouth: "small",
  },
]

/** All of his air goes out at once, and he lies there as flat as a cushion. */
const FLAT: readonly Act[] = [
  {
    from: 0,
    pose: {
      ...arms(1.5, 0.1, 1.5, 0.1),
      ...brows(-0.5, -6),
      ...cheeks(-0.5),
      ...whiskers(0.5),
      nozzle: { wide: -0.3, tall: 0.25 },
      backBoot: { x: -30 },
      frontBoot: { x: 30 },
    },
    steps: 4,
    shape: { tall: -0.86, wide: 0.16 },
    pull: 0.6,
    calms: 0.55,
    eyes: "dazed",
    mouth: "shout",
  },
  {
    from: 22,
    pose: {
      ...SLUMPS,
      ...arms(1.35, 0.15, 1.35, 0.15),
      backBoot: { x: -26 },
      frontBoot: { x: 26 },
    },
    steps: 20,
    shape: { tall: -0.82, wide: 0.12 },
    eyes: "dazed",
    mouth: "pant",
  },
  // He blows himself up again, in three gulps.
  ...[-52, -38, -24].map((from, i): Act => ({
    from,
    pose: {
      ...arms(1.1 - i * 0.3, 0.2, 1.1 - i * 0.3, 0.2),
      ...brows(-0.2, -6),
      ...cheeks(0.35),
      nozzle: { turn: -0.3, tall: 0.2 },
    },
    steps: 6,
    shape: { tall: [-0.52, -0.24, 0.1][i], wide: 0.04 },
    pull: 0.3,
    calms: 0.68,
    eyes: i === 2 ? "wide" : "shut",
    mouth: "small",
  })),
]

/** In the end he lets go at one step, and comes down at the other. */
const LETS_GO = 36
const LANDS = 74
/** A balloon that nobody has tied: round and round, and lower each time. */
export const flightOf = (foe: Foe) => {
  const part = (foe.moodSteps - LETS_GO) / (LANDS - LETS_GO)
  if (!isEnding(foe) || part <= 0 || part >= 1) return { x: 0, y: 0, turn: 0 }
  return {
    x: Math.sin(part * Math.PI * 3) * 330 * (1 - part * 0.45),
    y: Math.sin(part * Math.PI) * -330 - Math.sin(part * Math.PI * 4) * 110,
    turn: part * Math.PI * 4,
  }
}
/** As he comes down, his hat is still up there. */
export const hatAfter = (foe: Foe) => {
  const part = (foe.moodSteps - LANDS) / 13
  return isEnding(foe) && part > 0 && part < 1 ? Math.sin(part * Math.PI) : 0
}

const ACTS: Readonly<Record<string, readonly Act[]>> = {
  // The blow gives him the hiccups, and each of them puts more wind into him.
  "rest ends": [
    {
      from: 0,
      pose: {
        ...STARTLED,
        ...arms(1.8, 0.5, 1.8, 0.5),
        ...whiskers(0.7, 0.3),
      },
      steps: 4,
      shape: { tall: -0.4, bend: -0.5, lean: -0.14, x: -20 },
      pull: 0.45,
      calms: 0.6,
      eyes: "wide",
      mouth: "shout",
    },
    ...[6, 13, 20, 27].map((from, i): Act => ({
      from,
      pose: {
        ...arms(0.9 + i * 0.4, 0.3, 0.9 + i * 0.4, 0.3),
        ...brows(-0.2, -8 - i * 5),
        ...cheeks(0.2 + i * 0.27),
        ...whiskers(0.4 + i * 0.1, 0.4 + i * 0.2),
        nozzle: { turn: -0.3 - i * 0.1, tall: 0.15 + i * 0.1 },
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: 0.2 + i * 0.37, wide: 0.1 + i * 0.16 },
      pull: 0.34,
      calms: 0.66,
      eyes: i === 1 ? "shut" : "wide",
      mouth: "small",
    })),
    {
      from: LETS_GO,
      pose: {
        ...arms(2.6, 0.3, 2.6, 0.3, 0.2),
        ...brows(-0.3, -18),
        ...cheeks(-0.3),
        ...whiskers(1, 0.5),
        nozzle: { wide: 0.6, tall: 0.3, turn: -0.3 },
        backBoot: { x: -12, turn: 0.7 },
        frontBoot: { x: 12, turn: -0.7 },
      },
      steps: 3,
      shape: { tall: 0.5, wide: 0.05, bend: 0.3 },
      pull: 0.3,
      calms: 0.7,
      eyes: "dazed",
      mouth: "shout",
    },
    {
      from: LETS_GO + 18,
      pose: {
        ...arms(2.2, 0.3, 2.2, 0.3, 0.1),
        ...brows(-0.4, -12),
        ...cheeks(-0.5),
        ...whiskers(0.8, 0.3),
        nozzle: { wide: 0.3, turn: -0.2 },
        backBoot: { x: -8, turn: 0.5 },
        frontBoot: { x: 8, turn: -0.5 },
      },
      steps: 10,
      shape: { tall: -0.3, bend: -0.4 },
      eyes: "dazed",
      mouth: "shout",
    },
    { ...FLAT[0], from: LANDS },
    { ...FLAT[1], from: LANDS + 9, eyes: "shut", mouth: "pant", steps: 8 },
  ],
  "idle *": [
    { from: 0, pose: STANDS, steps: 16, shape: { bend: -0.08 }, pull: 0.12 },
  ],

  // His belly goes back like the stone of a sling, and then he follows his hat.
  "windup barge": [
    {
      from: 0,
      pose: STARTLED,
      steps: 5,
      shape: { tall: 0.22, bend: 0.16 },
      pull: 0.4,
      eyes: "wide",
      mouth: "small",
    },
    {
      from: 9,
      pose: {
        ...arms(1.7, 0.4, 0.5, 0.1),
        ...brows(0.35, 3),
        ...cheeks(0.1),
        ...whiskers(-0.2),
        nozzle: { turn: -0.2, wide: -0.2 },
        face: { turn: 0.55, x: 8 },
      },
      steps: 20,
      ease: swingOver,
      shape: { tall: 0.3, bend: -0.62, lean: -0.12, x: 5 },
      pull: 0.09,
      calms: 0.78,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: -36,
      pose: {
        ...arms(2, 0.5, 0.25, 0.05, 0.1),
        ...brows(0.42, 5),
        ...cheeks(0.25),
        ...whiskers(-0.3),
        nozzle: { turn: -0.25, wide: -0.26 },
        face: { turn: 0.55, x: 8 },
      },
      steps: 22,
      shape: { tall: 0.58, bend: -1.34, lean: -0.32, x: 12 },
      pull: 0.045,
      calms: 0.8,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: -HICCUP_STEPS,
      pose: {
        ...arms(2.2, 0.6, 0.15, 0, 0.2),
        ...brows(0.2, -8),
        ...cheeks(0.35),
        ...BRISTLES,
        nozzle: { turn: -0.3, wide: -0.3 },
        face: { turn: 0.55, x: 8 },
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: 0.66, bend: -1.45, lean: -0.34, x: 14 },
      pull: 0.2,
      eyes: "angry",
      mouth: "grit",
    },
  ],
  "strike barge": [
    {
      from: 0,
      pose: {
        ...arms(1.3, 0.2, -1.3, -0.2, 0.2),
        ...brows(0.4, 6),
        backWhisker: { turn: 0.35, wide: 0.3 },
        frontWhisker: { turn: -2.7, wide: 0.2 },
        nozzle: { wide: 0.2, turn: -0.3 },
        face: { turn: -0.2, y: -6 },
      },
      steps: 3,
      shape: { tall: 0.3, bend: 0.78, lean: 0.16, x: -34 },
      pull: 0.55,
      calms: 0.6,
      eyes: "angry",
      mouth: "shout",
    },
    {
      from: 5,
      pose: {
        ...arms(1.35, 0.3, -1.3, -0.3, 0.1),
        ...brows(0.4, 6),
        backWhisker: { turn: 0.35, wide: 0.3 },
        frontWhisker: { turn: -2.7, wide: 0.2 },
        nozzle: { turn: -0.35 },
        face: { turn: -0.15, y: -6 },
      },
      steps: 6,
      shape: { tall: -0.02, bend: 0.62, lean: 0.1, x: -14 },
      pull: 0.25,
      eyes: "angry",
      mouth: "shout",
    },
  ],
  // He digs his heels in, and all that is above them goes on.
  "rest barge": [
    {
      from: 0,
      pose: {
        ...arms(-0.9, -0.5, 1.9, 0.6),
        ...brows(-0.3, -12),
        ...whiskers(0.5),
        nozzle: { wide: -0.45, tall: 0.25 },
        frontBoot: { x: 20, turn: -0.35 },
        backBoot: { x: 14, turn: -0.35 },
      },
      steps: 4,
      shape: { tall: -0.5, bend: 1.15, lean: 0.14, x: 10 },
      pull: 0.4,
      calms: 0.66,
      eyes: "wide",
      mouth: "shout",
    },
    {
      from: 13,
      pose: {
        ...arms(1.4, 0.5, 0.5, 0.4),
        ...brows(-0.4, -7),
        ...whiskers(-0.2),
        nozzle: { turn: -0.3 },
      },
      steps: 9,
      shape: { tall: 0.3, bend: -0.75, lean: -0.1 },
      pull: 0.16,
      calms: 0.78,
      eyes: "dazed",
      mouth: "idle",
    },
    ...wornOut(28),
  ],

  // First all out, and then in, and in, and in, until he is as round as a balloon.
  "windup puffs": [
    {
      from: 0,
      pose: {
        ...SLUMPS,
        ...arms(0.9, 0.5, 0.9, 0.5),
        ...brows(0, -12),
      },
      steps: 9,
      shape: { tall: -0.42, bend: 0.4 },
      pull: 0.2,
      eyes: "wide",
      mouth: "small",
    },
    ...[12, 24, 36].map((from, i): Act => ({
      from,
      pose: {
        ...arms(0.9 + i * 0.35, 0.3, 0.9 + i * 0.35, 0.3),
        ...brows(-0.1, -6 - i * 3),
        ...cheeks(0.1 + i * 0.3),
        ...whiskers(0.1 + i * 0.1),
        nozzle: { turn: -0.25 - i * 0.14, tall: 0.15 + i * 0.1 },
      },
      steps: 8,
      shape: {
        tall: 0.18 + i * 0.36,
        wide: 0.06 + i * 0.09,
        bend: -0.2 - i * 0.14,
        lean: -0.03 - i * 0.03,
      },
      pull: 0.22,
      calms: 0.66,
      eyes: "shut",
      mouth: "small",
    })),
    {
      from: -26,
      pose: {
        ...arms(1.8, 0.2, 1.25, 0.2),
        ...brows(-0.15, -18),
        ...cheeks(0.7),
        ...whiskers(0.2),
        nozzle: { turn: -0.45, tall: 0.4 },
      },
      steps: 20,
      shape: { tall: 0.98, wide: 0.28, bend: -0.5, lean: -0.09 },
      pull: 0.12,
      eyes: "wide",
      mouth: "small",
    },
    {
      from: -HICCUP_STEPS,
      pose: {
        ...arms(2.1, 0.4, 1.15, 0.1),
        ...brows(0.1, -22),
        ...cheeks(0.85),
        ...BRISTLES,
        nozzle: { turn: -0.5, tall: 0.5 },
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: 1.06, wide: 0.32, bend: -0.6, lean: -0.11 },
      pull: 0.2,
      eyes: "wide",
      mouth: "small",
    },
  ],
  // Each cough folds him up, and he has to fetch the next one.
  "strike puffs": [
    {
      from: 0,
      pose: {
        ...arms(1, 0.3, -0.6, -0.3),
        ...brows(0.4, 5),
        ...cheeks(-0.4),
        ...whiskers(0.9, 0.2),
        nozzle: { wide: 0.5, tall: 0.2, x: 10, turn: -0.55 },
      },
      steps: 3,
      shape: { tall: -0.5, bend: 0.7, lean: 0.14, x: 10 },
      pull: 0.55,
      calms: 0.58,
      eyes: "angry",
      mouth: "shout",
    },
    {
      from: 9,
      pose: {
        ...arms(1.2, 0.4, 1, 0.4),
        ...brows(0, -8),
        ...cheeks(0.5),
        ...whiskers(0.2),
        nozzle: { turn: -0.4, tall: 0.25 },
      },
      steps: 13,
      ease: easeIn,
      shape: { tall: 0.5, wide: 0.14, bend: -0.4, lean: -0.06 },
      pull: 0.13,
      eyes: "cross",
      mouth: "small",
    },
  ],
  "strike puffs done": [{ ...wornOut()[0], steps: 10 }],

  // He takes himself by the hat, and pulls until there is no more of him.
  "windup chord": [
    {
      from: 0,
      pose: {
        ...arms(1.6, 1.4, 1.6, 1.4),
        ...brows(0.1, -8),
        ...cheeks(-0.3),
      },
      steps: 9,
      shape: { tall: -0.4 },
      pull: 0.25,
      eyes: "cross",
      mouth: "grit",
    },
    ...[14, 27].map((from, i): Act => ({
      from,
      pose: {
        ...arms(2.75, 0.3, 2.75, 0.3, 0.15 + i * 0.35),
        ...brows(0.35, 2),
        ...cheeks(0.1 + i * 0.25),
        nozzle: { turn: -0.15 },
      },
      steps: 9,
      shape: { tall: 0.42 + i * 0.42, wide: -0.1 - i * 0.05, bend: 0.12 },
      pull: 0.26,
      calms: 0.62,
      eyes: "shut",
      mouth: "grit",
    })),
    {
      from: -26,
      pose: {
        ...arms(2.9, 0.15, 2.9, 0.15, 0.72),
        ...brows(0.1, -10),
        ...cheeks(0.5),
        nozzle: { turn: -0.2 },
      },
      steps: 16,
      shape: { tall: 1.1, wide: -0.2 },
      pull: 0.13,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: -HICCUP_STEPS,
      pose: {
        ...arms(2.95, 0.15, 2.95, 0.15, 0.85),
        ...brows(-0.1, -16),
        ...cheeks(0.6),
        ...BRISTLES,
        nozzle: { turn: -0.25 },
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: 1.2, wide: -0.22 },
      pull: 0.22,
      eyes: "wide",
      mouth: "grit",
    },
  ],
  // And down. Then up again, for the next one, and it gets harder each time.
  "strike chord": [
    {
      from: 0,
      pose: {
        ...arms(2, 0.9, 2, 0.9, -0.1),
        ...brows(0.4, 4),
        ...cheeks(0.35),
        ...whiskers(1, 0.2),
        nozzle: { wide: 0.3, tall: 0.15 },
      },
      steps: 3,
      shape: { tall: -0.74, wide: 0.1 },
      pull: 0.6,
      calms: 0.56,
      eyes: "angry",
      mouth: "shout",
    },
    {
      from: 18,
      pose: {
        ...arms(1.7, 1.2, 1.7, 1.2),
        ...brows(-0.2, -3),
        ...cheeks(-0.3),
        ...whiskers(-0.2),
      },
      steps: 12,
      shape: { tall: -0.5 },
      eyes: "tired",
      mouth: "pant",
    },
    {
      from: 40,
      pose: {
        ...arms(2.7, 0.3, 2.7, 0.3, 0.2),
        ...brows(0.35, 2),
        ...cheeks(0.1),
      },
      steps: 10,
      shape: { tall: 0.24, wide: -0.08, bend: 0.14 },
      pull: 0.2,
      calms: 0.64,
      eyes: "shut",
      mouth: "grit",
    },
    {
      from: 57,
      pose: {
        ...arms(2.9, 0.15, 2.9, 0.15, 0.6),
        ...brows(0.35, 1),
        ...cheeks(0.35),
      },
      steps: 12,
      shape: { tall: 0.9, wide: -0.17, bend: -0.1 },
      pull: 0.12,
      calms: 0.72,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: PUMPS_APART - HICCUP_STEPS,
      pose: {
        ...arms(2.95, 0.15, 2.95, 0.15, 0.78),
        ...brows(-0.1, -14),
        ...cheeks(0.6),
        ...BRISTLES,
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: 1.1, wide: -0.2 },
      pull: 0.2,
      eyes: "wide",
      mouth: "grit",
    },
  ],

  // He looks up to where he will be, and then there is nearly nothing left of him.
  "windup flop": [
    {
      from: 0,
      pose: {
        ...STARTLED,
        ...arms(2.2, 0.4, 2.2, 0.4),
        nozzle: { turn: -0.5 },
      },
      steps: 8,
      shape: { tall: 0.34, bend: -0.24 },
      pull: 0.3,
      eyes: "wide",
      mouth: "small",
    },
    {
      from: 12,
      pose: {
        ...arms(1.35, 0.1, 1.35, 0.1, 0.15),
        ...brows(0.35, 4),
        ...cheeks(0.3),
        nozzle: { turn: -0.7, wide: -0.1 },
        backBoot: { x: -26, turn: -0.1 },
        frontBoot: { x: 26 },
      },
      steps: 16,
      ease: easeOut,
      shape: { tall: -0.56, wide: 0.06 },
      pull: 0.2,
      calms: 0.66,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: 24,
      steps: 7,
      pose: {
        ...arms(1.7, 0.2, 1.7, 0.2, 0.1),
        ...brows(0.2, -4),
        ...cheeks(0.2),
        nozzle: { turn: -0.6, wide: -0.1 },
        backBoot: { x: -26, turn: -0.1 },
        frontBoot: { x: 26 },
      },
      shape: { tall: -0.3, wide: 0.06 },
      pull: 0.2,
      calms: 0.66,
      eyes: "wide",
      mouth: "small",
    },
    {
      from: -33,
      pose: {
        ...arms(1.5, -0.1, 1.5, -0.1, 0.25),
        ...brows(0.42, 4),
        ...cheeks(0.5),
        nozzle: { turn: -0.8, wide: -0.1 },
        backBoot: { x: -32, turn: -0.1 },
        frontBoot: { x: 32 },
      },
      steps: 16,
      shape: { tall: -0.87, wide: 0.18 },
      pull: 0.1,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: -HICCUP_STEPS,
      pose: {
        ...arms(1.65, -0.25, 1.65, -0.25, 0.3),
        ...brows(0, -8),
        ...cheeks(0.7),
        ...BRISTLES,
        nozzle: { turn: -0.9 },
        backBoot: { x: -36, turn: -0.1 },
        frontBoot: { x: 36 },
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: -0.93, wide: 0.24 },
      pull: 0.25,
      eyes: "angry",
      mouth: "grit",
    },
  ],
  "strike flop": [
    {
      from: 0,
      pose: {
        ...arms(0.15, 0, 0.15, 0, 0.35),
        ...brows(0.3, -4),
        ...cheeks(-0.3),
        ...whiskers(-0.9),
        nozzle: { turn: -0.9 },
        backBoot: { x: 12, y: 12, turn: 0.5 },
        frontBoot: { x: -12, y: 12, turn: 0.5 },
      },
      steps: 3,
      shape: { tall: 0.95, wide: -0.16 },
      pull: 0.5,
      calms: 0.62,
      eyes: "angry",
      mouth: "shout",
    },
    // Up there he turns over, and has a moment to think of it.
    {
      from: 11,
      pose: {
        ...arms(1.9, 0.2, 1.9, 0.2, 0.2),
        ...brows(0, -14),
        ...cheeks(0.6),
        nozzle: { turn: -0.3 },
        backBoot: { x: -16, turn: 0.6 },
        frontBoot: { x: 16, turn: -0.3 },
      },
      steps: 8,
      shape: { tall: 0.05, wide: 0.1, lean: 0.55, x: -34 },
      pull: 0.16,
      eyes: "wide",
      mouth: "small",
    },
    // Belly first
    {
      from: 23,
      pose: {
        ...arms(2, 0.3, 1.9, 0.3, 0.2),
        ...brows(0.42, 4),
        ...whiskers(1, 0.2),
        nozzle: { turn: -0.5 },
        backBoot: { x: -26, y: -8, turn: 0.9 },
        frontBoot: { x: 18, y: -8, turn: 0.5 },
      },
      steps: 6,
      shape: { tall: 0.14, wide: 0.16, bend: -0.45, lean: 0.95, x: -66, y: 24 },
      pull: 0.2,
      eyes: "angry",
      mouth: "shout",
    },
  ],
  "rest flop": [
    { ...FLAT[0], from: 0 },
    ...wornOut(10).map((act, i) => (i ? act : { ...act, steps: 10 })),
  ],
  "rest flat": FLAT,

  // With her on his back he is a cushion, and a proud one.
  "windup skylark": [
    {
      from: 0,
      pose: {
        ...arms(0.5, 0.9, 0.5, 0.9),
        ...brows(-0.1, -14),
        nozzle: { turn: -0.5 },
      },
      steps: 9,
      shape: { tall: -0.2 },
      eyes: "wide",
      mouth: "small",
    },
    {
      from: 20,
      pose: {
        ...arms(1.9, 0.9, 1.9, 0.9),
        ...brows(0.4, 5),
        ...cheeks(0.4),
        ...whiskers(0.2),
        nozzle: { turn: 0.15, wide: -0.2 },
        backBoot: { x: -18 },
        frontBoot: { x: 18 },
      },
      steps: 20,
      shape: { wide: 0.14 },
      pull: 0.3,
      eyes: "shut",
      mouth: "grit",
    },
    {
      from: -HICCUP_STEPS,
      pose: {
        ...arms(2.1, 0.8, 2.1, 0.8),
        ...brows(0, -12),
        ...cheeks(0.6),
        ...BRISTLES,
        backBoot: { x: -24 },
        frontBoot: { x: 24 },
      },
      steps: 4,
      ease: overshoot,
      shape: { wide: 0.2 },
      pull: 0.3,
      eyes: "wide",
      mouth: "grit",
    },
  ],
  "strike skylark": [
    {
      from: 0,
      pose: {
        ...arms(2.9, 0.1, 2.9, 0.1, 0.6),
        ...brows(-0.2, -14),
        ...cheeks(-0.4),
        nozzle: { turn: -0.7 },
      },
      steps: 3,
      shape: { tall: 1.25, wide: -0.2 },
      pull: 0.6,
      calms: 0.64,
      eyes: "wide",
      mouth: "shout",
    },
  ],
  "rest skylark": [
    {
      from: 0,
      pose: {
        ...arms(2.8, 0.1, 2.8, 0.1, 0.5),
        ...brows(-0.3, -14),
        ...cheeks(-0.4),
        nozzle: { turn: -0.7 },
      },
      steps: 6,
      shape: { tall: 0.9, wide: -0.14 },
      pull: 0.3,
      calms: 0.8,
      eyes: "wide",
      mouth: "shout",
    },
    ...wornOut(16),
  ],

  // What is left of her is all that he has. He climbs on, and nearly falls off.
  "windup pogo": [
    {
      from: 0,
      pose: { ...arms(1.2, 0.5, 1.2, 0.5), ...brows(-0.4, -8) },
      steps: 10,
      shape: { tall: -0.4, bend: 0.3 },
      pull: 0.2,
      eyes: "tired",
      mouth: "idle",
    },
    {
      from: 18,
      pose: {
        ...arms(2.5, 0.2, 2.1, 0.2),
        ...brows(-0.2, -14),
        ...whiskers(0.3),
      },
      steps: 8,
      shape: { tall: 0.4, bend: -0.3 },
      pull: 0.25,
      calms: 0.8,
      eyes: "wide",
      mouth: "shout",
    },
    {
      from: 32,
      pose: {
        ...arms(0.5, -0.4, 0.5, 0.6),
        ...brows(0.35, 4),
        ...cheeks(0.3),
      },
      steps: 12,
      shape: { tall: -0.5, wide: 0.06 },
      pull: 0.15,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: -HICCUP_STEPS,
      pose: {
        ...arms(0.6, -0.4, 0.6, 0.6),
        ...brows(0, -8),
        ...cheeks(0.6),
        ...BRISTLES,
      },
      steps: 4,
      ease: overshoot,
      shape: { tall: -0.64, wide: 0.1 },
      pull: 0.22,
      eyes: "angry",
      mouth: "grit",
    },
  ],
  // Down with his knees, then up, over, and down.
  "strike pogo": [
    {
      from: 0,
      pose: {
        ...arms(0.5, -0.4, 0.5, 0.6),
        ...brows(0.4, 5),
        ...cheeks(0.4),
        ...whiskers(-0.4),
      },
      steps: 3,
      shape: { tall: -0.62, wide: 0.08 },
      pull: 0.5,
      calms: 0.6,
      eyes: "angry",
      mouth: "grit",
    },
    {
      from: 20,
      pose: {
        ...arms(0.3, -0.4, 0.3, 0.6),
        ...brows(0, -10),
        ...whiskers(-0.7),
      },
      steps: 4,
      shape: { tall: 0.55, wide: -0.08 },
      pull: 0.4,
      calms: 0.65,
      eyes: "wide",
      mouth: "shout",
    },
    {
      from: 40,
      pose: {
        ...arms(2.2, 0.2, 2.2, 0.2),
        ...brows(0.4, 5),
        ...whiskers(0.9),
      },
      steps: 8,
      shape: { tall: 0.16, bend: 0.2 },
      eyes: "angry",
      mouth: "shout",
    },
  ],

  // He holds on to his end of the rope, and it takes all of him.
  "windup rope": [
    {
      from: 0,
      pose: { ...arms(0.8, 0.6, 1.3, 0.4), ...brows(-0.1, -10) },
      steps: 14,
      ease: overshoot,
      shape: { tall: 0.3, bend: -0.5, lean: -0.1 },
      eyes: "wide",
      mouth: "small",
    },
    {
      from: 17,
      pose: {
        ...arms(1.2, 0.6, 1.5, 0.4),
        ...brows(0.35, 3),
        ...cheeks(0.35),
        nozzle: { turn: -0.3 },
      },
      steps: 7,
      shape: { tall: -0.1, bend: -0.3, lean: -0.24, x: -12 },
      pull: 0.24,
      eyes: "shut",
      mouth: "grit",
    },
    {
      from: -HICCUP_STEPS,
      pose: { ...arms(0.8, 0.6, 1.3, 0.4), ...brows(0.3, 2), ...BRISTLES },
      steps: 4,
      ease: overshoot,
      shape: { tall: 0.36, bend: -0.6, lean: -0.12 },
      pull: 0.25,
      eyes: "cross",
      mouth: "grit",
    },
  ],
  "strike rope": [
    {
      from: 0,
      pose: { ...arms(0.8, 0.6, 1.3, 0.4), ...brows(0.3, 2), ...cheeks(0.2) },
      steps: 4,
      shape: { tall: 0.1, bend: -0.25, lean: -0.05 },
      eyes: "cross",
      mouth: "grit",
    },
  ],
  "strike tangle": [
    {
      from: 0,
      pose: { ...arms(1.9, 0.3, 1.9, 0.3), ...brows(-0.4, -10) },
      steps: 4,
      shape: { tall: 0.3, bend: 0.5, lean: 0.16 },
      pull: 0.4,
      eyes: "wide",
      mouth: "shout",
    },
  ],
  "rest knot": [
    {
      from: 0,
      pose: {
        ...SLUMPS,
        ...arms(0.1, 0.1, 0.1, 0.1),
        ...cheeks(0.7),
        ...whiskers(0.3),
      },
      steps: 8,
      shape: { tall: 0.1, wide: -0.08 },
      eyes: "dazed",
      mouth: "grit",
    },
  ],

  "windup umbrella": [
    {
      from: 0,
      pose: {
        ...arms(0.5, -0.9, 2.3, 0.5),
        ...brows(0, -10),
        nozzle: { turn: -0.35 },
      },
      steps: 12,
      ease: overshoot,
      shape: { tall: 0.16, bend: -0.2 },
      eyes: "idle",
      mouth: "idle",
    },
    // It sticks, as it always does.
    {
      from: 14,
      pose: {
        ...arms(1.6, 1.6, 2, 0.9),
        ...brows(0.35, 3),
        ...cheeks(0.3),
      },
      steps: 7,
      shape: { tall: -0.42, wide: 0.05, bend: 0.1 },
      pull: 0.24,
      eyes: "cross",
      mouth: "grit",
    },
    {
      from: 25,
      pose: {
        ...arms(1.5, 0.3, 2.5, 0.3, 0.2),
        ...brows(-0.1, -14),
        ...whiskers(0.5),
        nozzle: { turn: -0.35 },
      },
      steps: 4,
      shape: { tall: 0.42, bend: -0.15 },
      pull: 0.4,
      calms: 0.72,
      eyes: "wide",
      mouth: "shout",
    },
    {
      from: 40,
      pose: {
        ...arms(0.6, -1.3, 2.4, 0.5),
        ...brows(-0.15, -8),
        ...whiskers(0.3),
        nozzle: { turn: -0.35 },
      },
      steps: 10,
      shape: { tall: 0.16, bend: -0.25 },
      eyes: "shut",
      mouth: "idle",
    },
  ],
  // As if it weren't raining at all.
  "strike umbrella": [
    {
      from: 0,
      pose: {
        ...arms(0.6, -1.3, 2.4, 0.5),
        ...brows(-0.15, -6),
        ...whiskers(0.3),
        nozzle: { turn: -0.25 },
      },
      steps: 6,
      shape: { tall: 0.1, bend: -0.2, lean: -0.03 },
      eyes: "shut",
      mouth: "small",
    },
  ],

  "rest *": wornOut(),
  // Up on his toes, as she is so much taller, and then belly against tin.
  "rest quarrel": [
    {
      from: 0,
      pose: {
        ...arms(1.9, 0.6, 1.9, 0.6),
        ...brows(-0.2, -12),
        ...cheeks(0.5),
        ...whiskers(0.9),
        nozzle: { turn: -0.5, wide: -0.3 },
      },
      steps: 3,
      shape: { tall: -0.44, bend: -0.5, lean: 0.14 },
      pull: 0.5,
      calms: 0.62,
      eyes: "cross",
      mouth: "shout",
    },
    {
      from: 7,
      pose: {
        ...arms(1, 1.1, 1.5, 0.5),
        ...brows(0.4, 4),
        ...whiskers(0.2),
        nozzle: { turn: -0.55 },
      },
      steps: 7,
      ease: overshoot,
      shape: { tall: 0.4, bend: -0.5, lean: -0.16, y: -4 },
      pull: 0.2,
      eyes: "cross",
      mouth: "shout",
    },
    {
      from: BUMP_EVERY - 9,
      pose: {
        ...arms(2.2, 0.6, -0.6, -0.3),
        ...brows(0.42, 6),
        ...whiskers(-0.3),
        nozzle: { turn: -0.6 },
      },
      steps: 6,
      shape: { tall: 0.3, bend: -0.8, lean: 0.14 },
      pull: 0.25,
      eyes: "cross",
      mouth: "grit",
    },
  ],

  "idle entrance": [
    {
      ...FLAT[1],
      from: 0,
      steps: 1,
      pull: 0.9,
      calms: 0.5,
      eyes: "shut",
      mouth: "idle",
    },
    ...[34, 50, 66].map((from, i): Act => ({ ...FLAT[2 + i], from })),
    {
      from: 84,
      pose: {
        ...arms(0.5, -1.3, 0.5, 1.4),
        ...brows(0.1, -8),
        ...cheeks(0.2),
        ...whiskers(0.5),
        nozzle: { turn: -0.3 },
      },
      steps: 14,
      ease: overshoot,
      shape: { tall: 0.26, bend: -0.36 },
      eyes: "idle",
      mouth: "idle",
    },
  ],
  // It is over, and at last they are in tune.
  "idle encore": [
    {
      from: 0,
      pose: {
        ...arms(0.5, -1, 0.5, 1),
        ...brows(0, -5),
        ...cheeks(0.1),
        nozzle: { turn: -0.2 },
      },
      steps: 10,
      eyes: "shut",
      mouth: "small",
    },
  ],
  // One long sigh, and then he pulls himself together.
  "idle grief": [
    {
      from: 0,
      pose: { ...STARTLED, ...brows(-0.5, -14), ...arms(0.3, 0.2, 0.3, 0.2) },
      steps: 8,
      shape: { tall: 0.2 },
      eyes: "wide",
      mouth: "small",
    },
    {
      from: 20,
      pose: {
        ...SLUMPS,
        ...arms(0, 0.1, 0, 0.1),
        ...brows(-0.55, -6),
        nozzle: { turn: 0.6, wide: -0.2 },
      },
      steps: 34,
      shape: { tall: -0.5, bend: 0.5 },
      pull: 0.03,
      calms: 0.8,
      eyes: "tired",
      mouth: "idle",
    },
    {
      from: 84,
      pose: {
        ...STANDS,
        ...arms(0.9, 1, 0.9, 1),
        ...brows(0.42, 4),
        ...whiskers(0.4),
      },
      steps: 10,
      ease: overshoot,
      shape: { tall: 0.3, bend: -0.3 },
      pull: 0.25,
      eyes: "cross",
      mouth: "grit",
    },
  ],
}

/** The rules let some rests begin half way through. He acts each of them from its start. */
const rests = new WeakMap<Foe, { began: number; last: number }>()
const sinceRest = (foe: Foe): number => {
  const { mood, moodSteps } = foe
  const known = rests.get(foe)
  if (mood !== "rest") {
    if (known) rests.delete(foe)
    return moodSteps
  }
  const isNew = !known || moodSteps < known.last
  const began = isNew ? Math.max(0, moodSteps - 1) : known.began
  rests.set(foe, { began, last: moodSteps })
  return moodSteps - began
}

const PUFFS_LAST = 20
/** In what does something again and again, how long ago it last began. */
const phaseOf = (foe: Foe): number => {
  const { mood, attack, moodSteps, isGrounded, aimY, vy } = foe
  const since = Math.max(0, moodSteps - 1)
  switch (`${mood} ${attack}`) {
    case "strike puffs":
      return since % PUFFS_APART
    case "strike chord":
      return since % PUMPS_APART
    case "rest quarrel":
      return moodSteps % BUMP_EVERY
    case "strike pogo":
      return isGrounded ? Math.min(12, Math.max(0, aimY)) : vy < 0 ? 20 : 40
    case "rest barge":
    case "rest flop":
      return sinceRest(foe)
  }
  return moodSteps
}

/** Which of his rows he is in now, and how far down in it. */
const placeIn = (foe: Foe): readonly [string, number] => {
  const { mood, attack, moodSteps } = foe
  const own = `${mood} ${attack}`
  const look = own in ACTS ? own : mood === "rest" ? "rest *" : "idle *"
  const row = ACTS[look]
  const phase = phaseOf(foe)
  const isBound = mood === "windup" || mood === "rest"
  const left = isBound && !isEnding(foe) ? stepsLeft(foe) : Infinity
  // Once he has coughed up all that he had, he is done before the rules say so.
  const isSpent =
    own === "strike puffs" &&
    phase >= PUFFS_LAST &&
    moodSteps > PUFFS_APART * (foe.cracks > 0 || foe.isAlone ? 4 : 3)
  if (isSpent) return ["strike puffs done", 0]
  let at = 0
  row.forEach(({ from }, i) => {
    if (from >= 0 ? phase >= from : left <= -from) at = i
  })
  return [look, at]
}
const nowOf = (foe: Foe): Act => {
  const [look, at] = placeIn(foe)
  return ACTS[look][at]
}

const nameOf = (look: string, at: number) => `${look.split(" ")[1]}/${at}`
const moodOf = (look: string) => look.split(" ")[0]

/** The name of the moment that he is in, by which his pose is found. */
export const momentOf = (foe: Foe): string => {
  const [look, at] = placeIn(foe)
  return look === "strike puffs done" ? "done/0" : nameOf(look, at)
}
/** What his face is doing: it is asked with the name of his moment in place of an attack. */
const actOf = ({ mood, attack }: Foe): Act | undefined => {
  const [name, at] = attack.split("/")
  if (name === "done") return ACTS["strike puffs done"][0]
  return ACTS[`${mood} ${name}`]?.[Number(at)]
}
export const eyesOf = (foe: Foe): string => actOf(foe)?.eyes ?? "idle"
export const mouthOf = (foe: Foe): string => actOf(foe)?.mouth ?? "idle"

export const poses: FoeGlass["poses"] = {
  idle: { pose: STANDS, steps: 16 },
  rest: { pose: SLUMPS, steps: 16 },
  ...Object.fromEntries(
    Object.entries(ACTS).flatMap(([look, row]) =>
      row.map(({ pose = {}, steps = 12, ease = easeOut }, at) => [
        look === "strike puffs done"
          ? "strike done/0"
          : `${moodOf(look)} ${nameOf(look, at)}`,
        { pose, steps, ease },
      ]),
    ),
  ),
}

const names = ["tall", "wide", "bend", "lean", "x", "y"] as const
const LEAST = -0.95
const HIGHEST_HAT = 38

/** One thing that is pulled to where it should be. */
type Pulled = { now: number; speed: number }

/** All of him that is moved by its own weight. */
export type Breath = Readonly<{
  shape: Shape
  /** How high his hat is over his head, and how far it is turned. */
  hat: number
  hatTurn: number
}>

const createBreath = () => {
  const pulled = Object.fromEntries(
    names.map((name) => [name, { now: 0, speed: 0 }]),
  ) as Record<keyof Shape, Pulled>
  const spin = createSpring(0, { stiffness: 0.1, damping: 0.86 })
  let hat = 0
  let hatSpeed = 0
  let facing = 0
  let moment = ""
  return (foe: Foe, more: Partial<Shape>): Breath => {
    const { shape = {}, pull = 0.16, calms = 0.72 } = nowOf(foe)
    if (facing && facing !== foe.facing) {
      // His feet are round first, then his belly, and his hat last of all.
      pulled.bend.now = -pulled.bend.now - 0.5
      pulled.lean.now *= -1
      pulled.x.now *= -1
      spin.kick(-0.12)
    }
    facing = foe.facing
    const wasTall = pulled.tall.now
    for (const name of names) {
      const one = pulled[name]
      const to = (shape[name] ?? 0) + (more[name] ?? 0)
      one.speed = (one.speed + (to - one.now) * pull) * calms
      one.now += one.speed
    }
    if (pulled.tall.now < LEAST) {
      pulled.tall.now = LEAST
      pulled.tall.speed *= -0.3
    }
    const next = `${foe.mood} ${momentOf(foe)}`
    const isHiccup =
      moment !== next &&
      foe.mood === "windup" &&
      Math.ceil(stepsLeft(foe)) <= HICCUP_STEPS &&
      !foe.attack.startsWith("umbrella")
    const isPumping = moment !== next && next === `strike chord/3`
    moment = next
    if (isHiccup || isPumping) {
      hatSpeed = 8.5
      spin.kick(0.05)
    }
    // It lies on his head, and is left behind when that goes down.
    const falls = (pulled.tall.now - wasTall) * LEATHER
    hatSpeed = hat > 0 ? hatSpeed - 1.3 : Math.max(hatSpeed, 0)
    hat = Math.max(0, hat + hatSpeed - Math.min(falls, 0) * 0.7)
    if (hat === 0) hatSpeed = 0
    if (hat > HIGHEST_HAT) hat = HIGHEST_HAT
    const now = {} as Shape
    for (const name of names) now[name] = pulled[name].now
    return { shape: now, hat, hatTurn: clamp(spin.step(0), -0.5, 0.5) }
  }
}

const breaths = new WeakMap<Foe, ReturnType<typeof createBreath>>()
/** Goes on by a step. Each of him has a breath of his own. */
export const breathe = (foe: Foe, more: Partial<Shape>): Breath => {
  const known = breaths.get(selfOf(foe)) ?? createBreath()
  breaths.set(selfOf(foe), known)
  return known(foe, more)
}

/** How far he is pressed in the rules, as a part of his leather. */
export const pressedIn = ({ height }: Foe) =>
  (height - huffkin.height) / SCALE / LEATHER

/** Whether he lies there, with no air in him. */
export const isDown = ({ mood, attack, moodSteps }: Foe) =>
  mood === "rest" && attack === "flat" && moodSteps < FLAT_STEPS - 52
