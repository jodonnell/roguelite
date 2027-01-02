import {
  BLOWN_STEPS,
  BREATH,
  SEEDS,
  SHED_STEPS,
} from "@/src/sim/foes/dandelord"
import type { Foe } from "@/src/sim/foes/foe"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import {
  arm,
  bow,
  brow,
  cheek,
  chest,
  farEye,
  GOLD,
  hand,
  LEAF,
  LEAF_LIGHT,
  lastHair,
  leg,
  monocle,
  moustache,
  mouth,
  nearEye,
  ruff,
  shoe,
  SILK,
  SILK_LIGHT,
  skull,
  tail,
  tuft,
} from "./dandelordGlass"
import { stirDandelord } from "./dandelordStirs"
import type { FoeGlass } from "./figure"
import { winceOf } from "./flinch"

const HIDDEN = { wide: -1, tall: -1 }
/** Where its head is, which all else hangs from. */
const HEAD = [0, -126] as const

const LOOKS = ["calm", "sly", "wide", "angry", "tired", "shut"] as const
const looksOf = (eye: (look: Look) => Glass) => ({
  idle: eye("calm"),
  ...Object.fromEntries(LOOKS.map((look) => [look, eye(look)])),
})
/** What its eyes say now: they start, take aim, and are shut before it lets go. */
const stares = (foe: Foe): string => {
  const { mood, moodSteps, attack, isAsleep } = foe
  if (isAsleep) return "shut"
  const winced = winceOf(foe)
  if (winced) return winced
  // Its hair is back. Where were we?
  const back = attack === "blown" ? BLOWN_STEPS : SHED_STEPS
  if (mood === "rest" && moodSteps > back - 16) return "sly"
  // It can't believe it, and then it has to.
  if (attack === "blown")
    return mood === "rest" && moodSteps > 56 ? "tired" : "wide"
  switch (mood) {
    case "idle":
      return attack === "preen" ? "sly" : "calm"
    case "windup":
      if (moodSteps < BREATH.folds) return "wide"
      return moodSteps < BREATH.shuts ? "angry" : "shut"
    case "strike":
      // The one with a crown looks where he throws.
      return attack === "trick" ? "angry" : "shut"
    case "rest":
      return "tired"
  }
}

type Place = Readonly<{ x?: number; y?: number; turn?: number }>
/** Its head and its hair go together, but its hair doesn't nod as far. */
const top = ({ x = 0, y = 0, turn = 0 }: Place) => ({
  head: { x, y, turn },
  hair: { x, y },
})
const arms = (
  near: number,
  nearBent: number,
  far: number,
  farBent: number,
) => ({
  nearArm: { turn: near },
  nearHand: { turn: nearBent },
  farArm: { turn: far },
  farHand: { turn: farBent },
})
/** Each leg, how far it is drawn up, and where its toes point. */
const legs = (near: number, far: number, tall = 0, toes = 0) => ({
  nearLeg: { turn: near, tall },
  farLeg: { turn: far, tall },
  nearShoe: { turn: toes },
  farShoe: { turn: toes },
})
const brows = (y: number, turn: number) => ({
  browNear: { y, turn },
  browFar: { y, turn: -turn },
})
/** Both ends of its moustache: up as they turn by more than 0. */
const waxed = (turn: number, y = 0, wide = 0) => ({
  moustacheNear: { turn, y, wide },
  moustacheFar: { turn: -turn, y, wide },
})
const cheeks = (size: number) => ({
  cheekNear: { wide: size, tall: size },
  cheekFar: { wide: size, tall: size },
})
const shut = { mouth: HIDDEN }
/** Its monocle falls out of its eye, and dangles at its chin. */
const fallen = { monocle: { x: 5, y: 39, turn: 0.5, wide: -0.2, tall: -0.15 } }
const haired = { lastHair: HIDDEN }

/** A dandelion that has never yet been seen without its hair, as far as it knows. */
export const dandelord: FoeGlass = {
  tells: true,
  scale: 1.15,
  gives: 0.7,
  parts: {
    hair: { at: HEAD },
    ...Object.fromEntries(
      // The lowest ones first, so that those on top lie over them.
      [0, 6, 1, 5, 2, 4, 3]
        .slice(0, SEEDS)
        .map((i) => [`tuft${i}`, { on: "hair", isLost: true, glass: tuft }]),
    ),
    head: { at: HEAD },
    chest: {
      on: "head",
      at: [0, 37],
      late: 0.3,
      hangs: true,
      points: Math.PI / 2,
      glass: chest,
    },
    nearTail: {
      on: "chest",
      isBehind: true,
      at: [-5, 36],
      late: 0.7,
      points: Math.PI / 2,
      glass: tail,
    },
    farTail: {
      on: "chest",
      isInner: true,
      isBehind: true,
      at: [6, 36],
      late: 0.6,
      points: Math.PI / 2,
      glass: tail,
    },
    farLeg: {
      on: "chest",
      isBehind: true,
      at: [4, 43],
      late: 0.5,
      points: Math.PI / 2,
      glass: leg(1),
    },
    farShoe: { on: "farLeg", at: [1, 38], late: 0.3, glass: shoe },
    nearLeg: {
      on: "chest",
      isBehind: true,
      at: [-4, 43],
      late: 0.55,
      points: Math.PI / 2,
      glass: leg(-1),
    },
    nearShoe: { on: "nearLeg", at: [-1, 38], late: 0.35, glass: shoe },
    farArm: {
      on: "chest",
      isInner: true,
      at: [9, 2],
      late: 0.25,
      points: 0,
      glass: arm,
    },
    farHand: { on: "farArm", at: [29, 0], late: 0.4, points: 0, glass: hand },
    ruff: { on: "head", isInner: true, at: [0, 29], glass: ruff },
    bow: {
      on: "head",
      isInner: true,
      at: [1, 39],
      late: 0.3,
      hops: 0.2,
      glass: bow,
    },
    lastHair: {
      on: "head",
      at: [3, -29],
      late: 0.8,
      bends: [-1.35, -1.0, -0.3],
      isLost: true,
      glass: lastHair,
    },
    skull: { on: "head", glass: skull },
    face: { on: "head", gazes: 5 },
    mouth: { on: "face", isInner: true, at: [3, 14], glass: mouth },
    cheekNear: { on: "face", isInner: true, at: [-17, 15], glass: cheek },
    cheekFar: { on: "face", isInner: true, at: [22, 15], glass: cheek },
    monocle: { on: "face", isInner: true, at: [17, -7], glass: monocle },
    nearEye: {
      on: "face",
      isInner: true,
      blinks: true,
      looks: looksOf(nearEye),
      wears: stares,
    },
    farEye: {
      on: "face",
      isInner: true,
      at: [17, -7],
      blinks: true,
      looks: looksOf(farEye),
      wears: stares,
    },
    browNear: { on: "face", isInner: true, at: [-13, -22], glass: brow(-1) },
    browFar: { on: "face", isInner: true, at: [19, -24], glass: brow(1) },
    moustacheNear: {
      on: "face",
      isInner: true,
      at: [2, 15],
      late: 0.25,
      points: Math.PI,
      glass: moustache(-1),
    },
    moustacheFar: {
      on: "face",
      isInner: true,
      at: [4, 15],
      late: 0.25,
      points: 0,
      glass: moustache(1),
    },
    // It does its hair with this one.
    nearArm: {
      on: "head",
      isInner: true,
      at: [-10, 40],
      late: 0.25,
      points: 0,
      glass: arm,
    },
    nearHand: { on: "nearArm", at: [29, 0], late: 0.4, points: 0, glass: hand },
  },
  poses: {
    idle: {
      pose: {
        ...shut,
        ...haired,
        ...cheeks(-0.45),
        // One hand at its hip, and the other held out, for whoever would like to kiss it.
        ...arms(2.5, -1.7, 0.45, -0.7),
        ...legs(0.1, -0.12),
        nearTail: { turn: 1.9 },
        farTail: { turn: 1.25 },
      },
      steps: 20,
      ease: swingOver,
    },
    // Look at it. It has all day.
    "idle preen": {
      pose: {
        ...shut,
        ...haired,
        ...cheeks(-0.3),
        ...top({ y: -4, turn: -0.14 }),
        ...arms(3.78, 0.75, 0.9, 1.9),
        ...legs(0.35, -0.2, 0, 0.3),
        ...brows(-4, -0.1),
        ...waxed(0.14),
        nearTail: { turn: 1.9 },
        farTail: { turn: 1.25 },
      },
      steps: 24,
      ease: swingOver,
    },
    windup: {
      // It sees somebody who has not admired it: its moustache stands on end.
      pose: {
        ...haired,
        ...cheeks(-0.45),
        ...top({ x: -3.9, y: -3, turn: -0.18 }),
        // Its monocle jumps out of its eye.
        monocle: { x: 13, y: -6, turn: 0.5 },
        ...arms(2.9, 0.5, -0.5, -0.5),
        ...legs(0.3, -0.4, 0, -0.4),
        ...brows(-9, -0.2),
        ...waxed(0.4, -2),
        mouth: { wide: -0.3, tall: -0.3 },
        nearTail: { turn: 2.3 },
        farTail: { turn: 0.8 },
      },
      steps: 5,
      ease: overshoot,
      next: [
        {
          // It folds, and breathes in, and draws up all that it has.
          after: BREATH.folds,
          steps: 24,
          ease: easeOut,
          pose: {
            ...haired,
            ...cheeks(-0.6),
            ...top({ x: -6, y: 34, turn: 0.24 }),
            ...arms(1.1, -1.5, 1.9, 1.5),
            ...legs(-0.9, -1.15, -0.25, 0.7),
            ...brows(3, 0.35),
            ...waxed(-0.55, 0, -0.1),
            mouth: { wide: -0.25, tall: 0.1 },
            chest: { tall: -0.1 },
            nearTail: { turn: 1.2 },
            farTail: { turn: 0.9 },
          },
        },
        {
          // All of it opens at once.
          after: BREATH.opens,
          steps: 15,
          ease: overshoot,
          pose: {
            ...shut,
            ...haired,
            ...cheeks(0.7),
            ...top({ x: -7, y: -6, turn: -0.2 }),
            ...arms(2.3, 0.35, 0.85, -0.35),
            ...legs(0.35, -0.1, 0.1, 1.05),
            ...brows(-2, 0.4),
            ...waxed(0.12, -1),
            skull: { wide: 0.08, tall: 0.03 },
            nearTail: { turn: 2.5 },
            farTail: { turn: 0.7 },
          },
        },
        {
          // Its eyes go shut. It is about to go off.
          after: BREATH.shuts,
          steps: 7,
          ease: easeOut,
          pose: {
            ...shut,
            ...haired,
            ...cheeks(1.15),
            ...top({ x: -12, y: 4, turn: -0.32 }),
            ...arms(2.8, 0.7, 0.3, -0.7),
            ...legs(0.7, 0.3, -0.1, 1.2),
            ...brows(5, 0.5),
            ...waxed(0.3, -1),
            skull: { wide: 0.14, tall: -0.05 },
            nearTail: { turn: 2.8 },
            farTail: { turn: 0.5 },
          },
        },
      ],
    },
    strike: {
      // Its head shoots forward, and its legs fly up after it.
      pose: {
        ...cheeks(-0.8),
        lastHair: { wide: -0.2, tall: -0.2 },
        monocle: { x: 16, y: 6, turn: 0.6 },
        ...top({ x: 13, y: 26, turn: 0.42 }),
        ...arms(3.3, -0.5, -0.9, 0.5),
        ...legs(1.55, 1.1, 0.12, 0.9),
        ...brows(4, 0.4),
        ...waxed(0.45, -3, 0.15),
        mouth: { wide: 0.3, tall: 0.15 },
        skull: { wide: 0.1, tall: -0.1 },
        nearTail: { turn: 2.9 },
        farTail: { turn: 2.3 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        {
          after: 7,
          steps: 9,
          ease: easeIn,
          pose: {
            ...cheeks(-0.8),
            ...fallen,
            ...top({ x: 8, y: 16, turn: 0.2 }),
            ...arms(2, -0.3, 1, 0.3),
            ...legs(-0.4, -0.7, 0, 0.3),
            ...brows(0, 0),
            ...waxed(0),
            mouth: { wide: 0.2, tall: 0.3 },
            nearTail: { turn: 1.5 },
            farTail: { turn: 1.1 },
          },
        },
      ],
    },
    rest: {
      // It hangs there like a wet glove.
      pose: {
        ...cheeks(-0.7),
        ...fallen,
        ...top({ x: 10, y: 30, turn: 0.42 }),
        ...arms(1.55, 0.25, 1.7, 0.1),
        ...legs(-0.25, -0.5, -0.1, 0.4),
        ...brows(4, -0.45),
        ...waxed(-0.75, 1),
        mouth: { wide: 0, tall: 0.1 },
        skull: { tall: -0.04 },
        nearTail: { turn: 1.65 },
        farTail: { turn: 1.45 },
      },
      steps: 16,
      ease: overshoot,
      next: [
        {
          // It notices, feels for its hair, and finds one.
          after: 34,
          steps: 14,
          ease: swingOver,
          pose: {
            ...cheeks(-0.6),
            ...fallen,
            ...top({ x: 2, y: 20, turn: 0.05 }),
            ...arms(3.5, 1.3, -0.35, -1.4),
            ...legs(0.1, -0.3, -0.05, 0.2),
            ...brows(-5, -0.45),
            ...waxed(-0.4, 1),
            mouth: { wide: -0.3, tall: -0.2 },
            nearTail: { turn: 1.8 },
            farTail: { turn: 1.3 },
          },
        },
        {
          // There it comes again, thank heavens.
          after: 56,
          steps: 20,
          ease: swingOver,
          pose: {
            ...shut,
            ...haired,
            ...cheeks(-0.3),
            ...top({ x: 0, y: 4, turn: -0.08 }),
            ...arms(2.5, -1.2, 0.3, -0.9),
            ...legs(0.1, -0.12),
            ...brows(-3, -0.1),
            ...waxed(0.1),
            nearTail: { turn: 1.9 },
            farTail: { turn: 1.25 },
          },
        },
      ],
    },
    ...Object.fromEntries(
      ["idle blown", "windup blown", "strike blown"].map((name) => [
        name,
        {
          pose: {
            ...cheeks(-0.7),
            ...fallen,
            ...top({ x: -8, y: -4, turn: -0.3 }),
            ...arms(2.9, 0.2, -0.3, 0.2),
            ...legs(0.5, -0.6, 0, -0.3),
            ...brows(-11, -0.35),
            ...waxed(0.6, -2),
            mouth: { wide: 0.1, tall: 0.2 },
            nearTail: { turn: 2.4 },
            farTail: { turn: 0.8 },
          },
          steps: 3,
        },
      ]),
    ),
    // Both hands over its head, where there is nothing any more.
    "rest blown": {
      pose: {
        ...fallen,
        ...cheeks(-0.7),
        ...top({ x: -3, y: 12, turn: -0.12 }),
        ...arms(3.5, 1.3, -0.35, -1.4),
        ...legs(0.45, -0.55, -0.15, -0.3),
        ...brows(-9, -0.5),
        ...waxed(0.3, 1),
        mouth: { wide: 0.1, tall: 0.2 },
        nearTail: { turn: 2.2 },
        farTail: { turn: 0.9 },
      },
      steps: 9,
      ease: overshoot,
      next: [
        {
          // Where has it gone? It peers after it, with a leaf over its eyes.
          after: 28,
          steps: 14,
          ease: swingOver,
          pose: {
            ...fallen,
            ...cheeks(-0.7),
            ...top({ x: 13, y: 16, turn: 0.22 }),
            ...arms(2.6, -0.9, -0.75, -1.5),
            ...legs(0.5, 0.1, 0, 0.2),
            ...brows(-7, -0.2),
            ...waxed(-0.1, 1),
            mouth: { wide: -0.3, tall: -0.3 },
            nearTail: { turn: 2.2 },
            farTail: { turn: 1.5 },
          },
        },
        {
          // All is lost.
          after: 56,
          steps: 16,
          ease: overshoot,
          pose: {
            ...fallen,
            ...cheeks(-0.6),
            ...top({ x: 8, y: 34, turn: 0.45 }),
            ...arms(1.6, 0.2, 1.65, 0.1),
            ...legs(-0.2, -0.45, -0.15, 0.4),
            ...brows(3, -0.55),
            ...waxed(-0.85, 1),
            mouth: { wide: -0.1, tall: -0.1 },
            nearTail: { turn: 1.6 },
            farTail: { turn: 1.45 },
          },
        },
        {
          after: 84,
          steps: 20,
          ease: swingOver,
          pose: {
            ...shut,
            ...haired,
            ...cheeks(-0.3),
            ...top({ y: 2, turn: -0.08 }),
            ...arms(2.5, -1.2, 0.3, -0.9),
            ...legs(0.1, -0.12),
            ...brows(-3, -0.1),
            ...waxed(0.1),
            nearTail: { turn: 1.9 },
            farTail: { turn: 1.25 },
          },
        },
      ],
    },
  },
  stirs: stirDandelord,
  glow: { color: "#8a9af0", floor: "#cfe0ff" },
  splinters: [SILK, SILK_LIGHT, LEAF, LEAF_LIGHT, GOLD],
}
