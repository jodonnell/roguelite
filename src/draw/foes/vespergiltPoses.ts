import type { Foe } from "@/src/sim/foes/foe"
import { QUICKER, WARNS } from "@/src/sim/foes/vespergilt"
import { creep, type Ease, easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * How the hunter holds itself. Each attack is told by its whole body, and each by an
 * outline of its own: it notices, gathers, holds its breath, and gives a last sign just
 * before it lets go. Then it lands with its weight, and is worn out.
 */

type Poses = FoeGlass["poses"]
type Pose = Poses[string]["pose"]

const HIDDEN = { wide: -1, tall: -1 }
/** Without what only its own shape has: the parts are there, and very small. */
const AS_BAT = {
  belly: { y: 10, wide: -0.52, tall: -0.62 },
  laces: { y: 10, wide: -0.52, tall: -0.62 },
  ruff: { y: 30, wide: -0.5, tall: -0.5 },
  head: { y: 62, wide: -0.48, tall: -0.48 },
  nearWing: { ...HIDDEN, y: 40 },
  farWing: { ...HIDDEN, y: 40 },
  waist: { y: 8, wide: -0.5, tall: -0.76 },
  lining: HIDDEN,
  nearCord: { y: 28, wide: -0.4, tall: -0.4 },
  farCord: { y: 28, wide: -0.4, tall: -0.4 },
  nearHand: HIDDEN,
  farHand: HIDDEN,
}
const AS_ITSELF = {
  nearSail: HIDDEN,
  farSail: HIDDEN,
  lining: { wide: -0.86, tall: -0.3 },
}

/** Its great wings out of the cloak: how far each is raised, and how large it is. */
const sails = (near: number, far = near, size = 0.2) => ({
  nearSail: { turn: near, wide: size, tall: size, y: -24 },
  farSail: { turn: -far, wide: size, tall: size, y: -24 },
})
/** The cloak as it hangs: how far each side is lifted away from the body. */
const cloak = (near: number, far = near, wide = 0) => ({
  nearWing: { turn: near, wide },
  farWing: { turn: -far, wide },
})
/** Ears that point up, for 1, or lie flat, for -1. */
const ears = (up: number) => ({
  nearEar: { turn: up > 0 ? up * 0.2 : up * 1.1 },
  farEar: { turn: up > 0 ? -up * 0.2 : -up * 1.1 },
})

/** What it does from this part of its warning on, and how long it takes to get there. */
type Key = Readonly<{ from: number; pose: Pose; steps: number; ease?: Ease }>

const fitted = (keys: readonly Key[], lasts: number): Poses[string] => {
  const [first, ...next] = keys.map(({ from, ...key }) => ({
    ...key,
    pose: { ...AS_ITSELF, ...key.pose },
    steps: Math.round(key.steps * (lasts / 60)),
    after: Math.round(from * lasts),
  }))
  return { ...first, next }
}

const AGAIN = " again"
/** Within a go it warns for less long, and so it moves through the same a little faster. */
export const againIn = ({ attack, mood, cracks }: Foe) =>
  mood === "windup" && cracks > 0 && `windup ${attack}${AGAIN}` in POSES
    ? attack + AGAIN
    : null

const warning = (attack: keyof typeof WARNS, keys: readonly Key[]): Poses => ({
  [`windup ${attack}`]: fitted(keys, WARNS[attack]),
  [`windup ${attack}${AGAIN}`]: fitted(keys, WARNS[attack] * QUICKER),
})

/** Low over the floor, with its wings up behind it like a bird that is about to dive. */
const MANTLES: Pose = {
  all: { turn: 0.95, x: -44, y: 16, tall: -0.1, wide: 0.06 },
  head: { turn: -0.85, x: 10, y: 2 },
  ...sails(0.15, -2.3, 0.95),
  ...cloak(0.05, 0.05, -0.3),
  ...ears(1),
  nearHand: { x: 40, y: -40, turn: 0.8 },
  farHand: { x: 46, y: -70, turn: 0.4 },
}
/** It leans back from there, and its wings go up as far as they can. */
const LEANS: Pose = {
  ...MANTLES,
  all: { turn: 0.84, x: -70, y: 22, tall: -0.2, wide: 0.14 },
  head: { turn: -0.8, x: 16, y: 8 },
  ...sails(0.5, -2.75, 1.05),
}
/** All of that snaps shut, and its ears lie flat. */
const COILS: Pose = {
  all: { turn: 1.12, x: -70, y: 24, tall: -0.34, wide: 0.2 },
  head: { turn: -1, x: 4, y: 22 },
  ...sails(-1.1, -1.1, -0.45),
  ...cloak(0.1),
  ...ears(-1),
}
/** As long and thin as it gets, with its wings far behind. */
const RUSHES: Poses[string] = {
  pose: {
    ...AS_ITSELF,
    all: { turn: 1.4, x: -64, tall: 0.4, wide: -0.1 },
    head: { turn: -1.2, x: 2, y: -6 },
    ...sails(-0.95, -0.95, 0.7),
    ...cloak(-0.1, -0.1, -0.2),
    nearEar: { turn: -2 },
    farEar: { turn: 2.4, x: -6 },
    nearHand: { y: -130, x: 20, turn: 1.3 },
    farHand: { y: -140, x: -10, turn: -1.4 },
  },
  steps: 4,
}

/** Its cloak stands open over the hero like a mouth. */
const JAWS: Pose = {
  all: { turn: 0.3, x: 18, y: -24, tall: 0.26, wide: 0.2 },
  lining: { wide: 0.06, tall: 0.16 },
  head: { turn: 0.1, x: 8, y: -4 },
  ...sails(1.1, 1.1, 0.9),
  nearWing: { turn: 2.5, x: -16 },
  farWing: { turn: -2.5, x: 16 },
  nearHand: { x: -96, y: -150, turn: 1.1 },
  farHand: { x: 96, y: -150, turn: -1.1 },
  ...ears(-0.7),
}
/** All shut at once. */
const SNAPS: Poses[string] = {
  pose: {
    ...AS_ITSELF,
    all: { turn: 0.2, x: 20, y: 6, wide: 0.12, tall: -0.06 },
    lining: { wide: -0.3, tall: 0 },
    ...sails(-0.95, -0.95, 0.95),
    ...cloak(0.42),
    nearHand: { x: -44, y: 14, turn: -0.5 },
    farHand: { x: 44, y: 14, turn: 0.5 },
    head: { y: 16, turn: -0.06 },
    ...ears(-1),
  },
  steps: 5,
}

/** Head down, and wrapped as tightly as somebody who has slept like that all day. */
const COCOON: Pose = {
  all: { turn: Math.PI, wide: -0.2, tall: 0.14 },
  head: { turn: -0.1, y: 6 },
  ...cloak(-0.12),
  ...ears(1),
}

/** Worn out it hangs there, with its tongue out, its ears down and its cloak on the floor. */
const PANTS: Pose = {
  all: { turn: 0.32, tall: -0.12, wide: 0.06, y: 14 },
  head: { turn: 0.3, x: 14, y: 20 },
  ...sails(-0.5, -0.75, 0.55),
  ...cloak(0.4, 0.1),
  ...ears(-1),
  nearHand: { x: 4, y: 22, turn: -0.7 },
  farHand: { x: 14, y: 26, turn: 0.8 },
}
/** First it lands, with all its weight, and from there it gets to that. */
const lands = (pose: Pose, after: number): Poses[string] => ({
  pose: { ...AS_ITSELF, ...pose },
  steps: 3,
  next: [
    { after, pose: { ...AS_ITSELF, ...PANTS }, steps: 16, ease: overshoot },
  ],
})

export const POSES: Poses = {
  idle: { pose: AS_BAT, steps: 16 },
  // It hangs in the air like something wet.
  "idle tired": {
    pose: {
      ...AS_BAT,
      head: { ...AS_BAT.head, y: 74, turn: 0.1 },
      nearEar: { turn: -0.9 },
      farEar: { turn: 0.9 },
      farSail: { turn: 0.34 },
      nearSail: { turn: -0.34 },
    },
    steps: 24,
  },
  // Out of the bat it folds up, head first, and stands there in its cloak.
  windup: { pose: AS_ITSELF, steps: 30, ease: creep },
  "windup dons": {
    pose: {
      ...AS_ITSELF,
      lining: { wide: -0.5, tall: -0.1 },
      nearWing: { turn: 0.55 },
      farWing: { turn: -0.55 },
      nearHand: { x: -34, y: -24, turn: 0.6 },
      farHand: { x: 34, y: -24, turn: -0.6 },
    },
    steps: 46,
    ease: overshoot,
  },
  "idle stands": { pose: AS_ITSELF, steps: 12 },

  // The rush: up on its toes, down low with its wings up, and all of it shut.
  ...warning("rush", [
    {
      from: 0,
      pose: {
        all: { turn: -0.3, x: -12, y: -16, tall: 0.16, wide: -0.06 },
        head: { turn: 0.24, y: -10 },
        ...cloak(0.5),
        ...ears(1),
      },
      steps: 10,
      ease: overshoot,
    },
    { from: 0.24, pose: MANTLES, steps: 18, ease: overshoot },
    { from: 0.55, pose: LEANS, steps: 24 },
    { from: 0.84, pose: COILS, steps: 7 },
  ]),
  // It digs its heels in, and its cloak flies on without it.
  ...warning("turns", [
    {
      from: 0,
      pose: {
        all: { turn: -0.8, x: -20, y: 10, tall: -0.06 },
        head: { turn: 0.66, x: 8 },
        ...sails(2.7, 0.3, 0.7),
        ...cloak(0.5, -0.3, -0.2),
        nearHand: { x: -40, y: -34, turn: 0.7 },
        farHand: { x: 30, y: -52, turn: -0.9 },
        ...ears(-0.6),
      },
      steps: 12,
      ease: overshoot,
    },
    { from: 0.45, pose: MANTLES, steps: 16, ease: overshoot },
    { from: 0.84, pose: COILS, steps: 7 },
  ]),
  "strike rush": RUSHES,
  "strike turns": RUSHES,

  // The purse: it hugs itself, throws its cloak open, and stands over the hero.
  ...warning("purse", [
    {
      from: 0,
      pose: {
        all: { turn: -0.14, wide: -0.22, tall: 0.04, y: 6 },
        head: { y: 16, turn: 0.1 },
        ...cloak(-0.28),
        ...ears(-0.6),
        nearHand: { x: 18, y: -6 },
        farHand: { x: -18, y: -6 },
      },
      steps: 9,
    },
    {
      from: 0.17,
      pose: {
        all: { turn: -0.16, x: -8, wide: 0.1, tall: 0.06 },
        lining: { wide: 0.12, tall: 0.1 },
        nearWing: { turn: 1.5, x: -24, tall: -0.06 },
        farWing: { turn: -1.5, x: 24, tall: -0.06 },
        nearHand: { x: -110, y: -60, turn: 0.5 },
        farHand: { x: 110, y: -60, turn: -0.5 },
        head: { y: -8, turn: 0.1 },
        ...ears(1),
      },
      steps: 18,
      ease: overshoot,
    },
    {
      from: 0.46,
      pose: {
        all: { turn: -0.3, x: -26, y: -6, wide: 0.2, tall: 0.12 },
        lining: { wide: 0.16, tall: 0.14 },
        nearWing: { turn: 1.8, x: -24 },
        farWing: { turn: -1.8, x: 24 },
        nearHand: { x: -106, y: -94, turn: 0.8 },
        farHand: { x: 106, y: -94, turn: -0.8 },
        head: { y: -12, turn: 0.2 },
        ...ears(1),
      },
      steps: 26,
    },
    { from: 0.82, pose: JAWS, steps: 9, ease: easeOut },
  ]),
  // Its cloak is open, but both hands are before the gold.
  "windup baits": {
    pose: {
      ...AS_ITSELF,
      nearWing: { turn: 1.1, x: -16, y: 2, tall: -0.12 },
      farWing: { turn: -1.1, x: 16, y: 2, tall: -0.12 },
      nearHand: { x: 24, y: -4, turn: -0.5 },
      farHand: { x: -24, y: -12, turn: 0.5 },
      head: { y: 6, turn: 0.16 },
    },
    steps: 16,
    ease: easeOut,
  },
  // Somebody has struck its hands, and it grows over them.
  ...warning("bites", [
    {
      from: 0,
      pose: {
        all: { turn: -0.24, x: -10, y: -14, wide: 0.16, tall: 0.16 },
        lining: { wide: 0.1, tall: 0.1 },
        ...sails(0.5, 0.5, 0.9),
        nearWing: { turn: 1.9, x: -20 },
        farWing: { turn: -1.9, x: 20 },
        nearHand: { x: -100, y: -100, turn: 0.9 },
        farHand: { x: 100, y: -100, turn: -0.9 },
        head: { y: -10, turn: 0.14 },
        ...ears(1),
      },
      steps: 16,
      ease: overshoot,
    },
    { from: 0.76, pose: JAWS, steps: 9 },
  ]),
  "strike purse": SNAPS,
  "strike bites": SNAPS,

  // The visit from above: it ducks, hangs there as a cocoon, and bursts open.
  ...warning("drop", [
    {
      from: 0,
      pose: {
        all: { tall: -0.34, wide: 0.24, y: 30 },
        head: { y: 24 },
        ...cloak(0.24),
        ...ears(-1),
      },
      steps: 7,
    },
    { from: 0.13, pose: COCOON, steps: 20, ease: overshoot },
    {
      from: 0.8,
      pose: {
        all: { turn: Math.PI, y: -16, tall: -0.06 },
        head: { turn: -0.1, y: -10 },
        ...sails(-0.35, -0.35, 1.1),
        ...cloak(0.1),
        ...ears(-0.6),
      },
      steps: 8,
      ease: overshoot,
    },
  ]),
  "strike drop": {
    pose: {
      ...AS_ITSELF,
      all: { turn: Math.PI, wide: -0.2, tall: 0.3 },
      ...sails(-1.15, -1.15, 0.7),
      ...cloak(-0.14),
      ...ears(-1),
    },
    steps: 3,
  },

  // The throw: it winds all of itself up backwards, and then reaches for the ceiling.
  ...warning("throw", [
    {
      from: 0,
      pose: {
        all: { turn: -0.5, x: -18, y: 8, tall: -0.1 },
        head: { turn: 0.5, x: 6 },
        ...sails(0.1, 0.5, 0.7),
        ...cloak(0.3, 0.1, -0.2),
        farHand: { x: -96, y: 10, turn: 2.4 },
        nearHand: { x: 60, y: -40, turn: 2.4 },
        ...ears(1),
      },
      steps: 18,
      ease: overshoot,
    },
    {
      from: 0.34,
      pose: {
        all: { turn: -0.78, x: -36, y: 18, tall: -0.16, wide: 0.1 },
        head: { turn: 0.74, x: 12 },
        ...sails(-0.1, 0.9, 0.85),
        ...cloak(0.6, 0.1, -0.2),
        farHand: { x: -120, y: -10, turn: 2.7 },
        nearHand: { x: 70, y: -50, turn: 2.4 },
        ...ears(1),
      },
      steps: 26,
    },
    {
      from: 0.76,
      pose: {
        all: { turn: -0.24, x: -4, y: -18, tall: 0.22, wide: -0.08 },
        head: { turn: 0.24, y: -6 },
        ...sails(0.5, -0.5, 0.8),
        ...cloak(0.2, 0.2, -0.2),
        farHand: { x: -14, y: -230, turn: -1.3 },
        nearHand: { x: 70, y: -60, turn: 2.4 },
        ...ears(-0.5),
      },
      steps: 9,
    },
  ]),
  "strike throw": {
    pose: {
      ...AS_ITSELF,
      all: { turn: 0.72, x: 26, y: 14 },
      head: { turn: -0.5, x: 6 },
      ...sails(0.5, -0.8, 0.5),
      ...cloak(0.5, -0.2),
      farHand: { x: 74, y: -74, turn: 0.1 },
      nearHand: { x: -50, y: 0, turn: 0.6 },
      ...ears(-1),
    },
    steps: 4,
    ease: overshoot,
  },

  // The rain: upside down over the hero, round with gold, and then wide open.
  ...warning("rain", [
    {
      from: 0,
      pose: {
        all: { wide: -0.14, tall: 0.1, y: -10 },
        ...cloak(-0.28),
        nearHand: { x: 18, y: 10 },
        farHand: { x: -18, y: 10 },
        ...ears(1),
      },
      steps: 8,
    },
    {
      from: 0.15,
      pose: {
        all: { turn: Math.PI, wide: 0.2, tall: -0.18 },
        head: { turn: -0.1 },
        lining: { wide: -0.45, tall: -0.1 },
        ...cloak(0.42),
        ...ears(1),
      },
      steps: 24,
      ease: overshoot,
    },
    {
      from: 0.84,
      pose: {
        all: { turn: Math.PI, wide: 0.42, tall: -0.42, y: -34 },
        head: { turn: -0.1, y: 14 },
        lining: { wide: -0.6, tall: -0.2 },
        ...cloak(0.1),
        ...ears(-1),
      },
      steps: 8,
    },
  ]),
  "strike rain": {
    pose: {
      ...AS_ITSELF,
      all: { turn: Math.PI, tall: -0.05, wide: 0.1 },
      lining: { wide: 0.1 },
      ...sails(0.35, 0.35, 0.9),
      nearWing: { turn: 1.1, x: -14, tall: -0.1 },
      farWing: { turn: -1.1, x: 14, tall: -0.1 },
      nearHand: { x: -90, y: -50, turn: 0.5 },
      farHand: { x: 90, y: -50, turn: -0.5 },
    },
    steps: 8,
    ease: overshoot,
  },

  strike: { pose: AS_ITSELF, steps: 4 },
  rest: { pose: { ...AS_ITSELF, ...PANTS }, steps: 20, ease: easeOut },
  // On its nose, with its cloak over its head.
  "rest rush": lands(
    {
      all: { turn: 1.9, x: 36, y: 20, tall: -0.16, wide: 0.1 },
      head: { turn: -0.5, y: 20 },
      ...sails(0.5, -1.6, 0.6),
      ...cloak(0.5),
      ...ears(-1),
    },
    11,
  ),
  "rest turns": lands(
    {
      all: { turn: 1.9, x: 36, y: 20, tall: -0.16, wide: 0.1 },
      head: { turn: -0.5, y: 20 },
      ...sails(0.5, -1.6, 0.6),
      ...cloak(0.5),
      ...ears(-1),
    },
    11,
  ),
  // Flat as a pancake, with both wings on the floor.
  "rest drop": lands(
    {
      all: { tall: -0.5, wide: 0.4, y: 44 },
      head: { y: 30, turn: 0.1 },
      ...sails(0.05, 0.05, 0.9),
      ...cloak(0.5),
      ...ears(-1),
    },
    13,
  ),
  // It has bitten off more than it can hold up.
  "rest purse": lands(
    {
      all: { tall: -0.24, wide: 0.2, y: 24, turn: 0.1 },
      head: { y: 20, turn: 0.1 },
      ...cloak(-0.1),
      ...ears(-0.5),
    },
    10,
  ),
  // Its arm has gone on without it.
  "rest throw": lands(
    {
      all: { turn: 0.86, x: 30, y: 24 },
      head: { turn: -0.2, y: 14 },
      ...cloak(0.9, 0.2),
      farHand: { x: 60, y: 40, turn: 1.2 },
      ...ears(-1),
    },
    12,
  ),
  // Its seam is open, its cloak trails behind, and its nose is at the floor.
  "rest stung": {
    pose: {
      ...AS_ITSELF,
      all: { turn: 1.32, x: -6 },
      lining: { wide: -0.66, tall: -0.3 },
      head: { turn: -0.8, x: 10, y: 4 },
      nearWing: { turn: 0.42, wide: -0.1 },
      farWing: { turn: 0.16, wide: -0.1 },
      nearEar: { turn: -0.5 },
      farEar: { turn: -0.2 },
      nearHand: { x: 52, y: -70, turn: 0.9 },
      farHand: { x: 50, y: -112, turn: 0.1 },
    },
    steps: 9,
    ease: overshoot,
  },
  "rest sheds": { pose: AS_BAT, steps: 28, ease: easeIn },
}
