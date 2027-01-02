import { EYES, openEyes, REST_STEPS, WINDUP } from "@/src/sim/foes/fortywink"
import type { Foe } from "@/src/sim/foes/foe"
import { creep, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import {
  brim,
  CAP,
  CAP_LIGHT,
  cap,
  cheek,
  DOWN,
  ear,
  eyeLooks,
  feather,
  flat,
  full,
  LINEN,
  LINEN_LIGHT,
  mouths,
  plump,
  pom,
  sock,
  streak,
  tongue,
} from "./fortywinkGlass"
import { DOZES, stirFortywink } from "./fortywinkStirs"
import { disc } from "./pieces"

/** Its middle over its feet. */
const MIDDLE = -40

const on = (part: string, x: number, y: number) =>
  ({ on: part, at: [x, y] }) as const

/** By when it has so much air in it that its case is round. */
const ROUND = 22
const caseOf = ({ mood, moodSteps }: Foe) => {
  if (mood === "windup" && moodSteps >= ROUND) return "full"
  return mood === "rest" && moodSteps < DOZES ? "flat" : "plump"
}

const eyeOf = (order: number) => (foe: Foe) => {
  const { mood, moodSteps } = foe
  switch (mood) {
    case "idle": {
      const open = openEyes(foe)
      if (open >= EYES) return "glares"
      return open > order ? "wide" : "shut"
    }
    case "windup":
      if (moodSteps < WINDUP.yawns) return "wide"
      return moodSteps < WINDUP.holds ? "squeezed" : "glares"
    case "strike":
      return "glares"
    case "rest":
      if (moodSteps < DOZES) return "dazed"
      return moodSteps < REST_STEPS - 12 ? "drowsy" : "shut"
  }
}

const mouthOf = (foe: Foe): keyof typeof mouths => {
  const { mood, moodSteps } = foe
  switch (mood) {
    case "idle":
      return openEyes(foe) > 0 ? "grumbles" : "snores"
    case "windup":
      if (moodSteps < WINDUP.yawns) return "snores"
      return moodSteps < WINDUP.holds ? "yawns" : "holds"
    case "strike":
      return "shouts"
    case "rest":
      return moodSteps < DOZES ? "pants" : "snores"
  }
}

/** Gone, until a pose brings it. */
const HIDDEN = { wide: -1, tall: -1 }
/** What most of its poses are without. */
const BARE = {
  smear: HIDDEN,
  cheekBack: HIDDEN,
  cheekFront: HIDDEN,
  tongue: HIDDEN,
  feather0: HIDDEN,
  feather1: HIDDEN,
  feather2: HIDDEN,
}
/** The end of its cap: how it leaves the cap, and how it goes on from there. */
const tail = (top: number, end: number) => ({
  tailTop: { turn: top },
  tailEnd: { turn: end },
})

/** A pillow that is fast asleep, and wants to stay so. */
export const fortywink: FoeGlass = {
  scale: 1,
  tells: true,
  parts: {
    smear: {
      at: [0, MIDDLE - 4],
      light: CAP_LIGHT,
      shine: 0.3,
      glass: [
        streak(74, 40, -1.7, 2.1, CAP_LIGHT),
        streak(66, 34, 1.35, 1.9, LINEN_LIGHT),
      ],
    },
    body: {
      at: [0, MIDDLE],
      looks: { idle: plump, plump, full, flat },
      wears: caseOf,
    },
    armBack: { ...on("body", -35, -24), isBehind: true, glass: ear(-2.5) },
    armFront: { ...on("body", 35, -24), isBehind: true, glass: ear(-0.64) },
    footBack: { ...on("body", -33, 25), isBehind: true, glass: ear(2.66) },
    footFront: { ...on("body", 33, 25), isBehind: true, glass: ear(0.48) },
    cheekBack: { ...on("body", -16, 17), glass: cheek },
    cheekFront: { ...on("body", 31, 16), glass: cheek },
    mouth: {
      ...on("body", 7, 16),
      looks: { idle: mouths.snores, ...mouths },
      wears: mouthOf,
    },
    tongue: { ...on("mouth", 2, 6), late: 0.4, hangs: true, glass: tongue },
    eyeBack: {
      ...on("body", -8, -4),
      gazes: 3,
      looks: { idle: eyeLooks(1).shut, ...eyeLooks(1) },
      wears: eyeOf(1),
    },
    eyeFront: {
      ...on("body", 22, -4),
      gazes: 3,
      looks: { idle: eyeLooks(-1).shut, ...eyeLooks(-1) },
      wears: eyeOf(0),
    },
    cap: { ...on("body", -3, -29), late: 0.1, glass: cap },
    tailTop: {
      ...on("cap", -3, -18),
      late: 0.3,
      points: 0,
      isBehind: true,
      glass: sock(25, 14, 11),
    },
    tailEnd: {
      ...on("tailTop", 25, 0),
      late: 0.45,
      points: 0,
      isBehind: true,
      glass: sock(21, 11, 7),
    },
    pom: { ...on("tailEnd", 27, 0), glass: pom },
    brim: { ...on("cap", 0, 2), glass: brim },
    // It snores. Awake, `stirs` leaves nothing of it.
    bubble: {
      ...on("body", 24, 12),
      light: "#bfe8ff",
      glass: [
        disc(11, 0, 12, 12, "#bfe8ff", { light: 1.3, outer: 1.6 }),
        disc(7, -5, 3, 4, "#ffffff", { light: 1.8, outer: 0 }),
      ],
    },
    ...Object.fromEntries(
      [0, 1, 2].map((i) => [
        `feather${i}`,
        {
          at: [(i - 1) * 24, -34],
          light: DOWN,
          shine: 0.15,
          isLost: true,
          glass: feather,
        } as const,
      ]),
    ),
  },
  poses: {
    // It has sunk into itself, and the end of its cap hangs into its face.
    idle: {
      pose: {
        ...BARE,
        body: { y: 8, tall: -0.14, wide: 0.07 },
        footBack: { turn: 0.1 },
        footFront: { turn: -0.1 },
        armBack: { turn: -0.1 },
        armFront: { turn: 0.1 },
        ...tail(0.15, 0.95),
      },
      steps: 18,
    },
    windup: {
      // It starts up, with all that it has in the air.
      pose: {
        ...BARE,
        body: { y: -4, tall: 0.16, wide: -0.08, turn: 0.04 },
        armBack: { turn: 0.75 },
        armFront: { turn: -0.75 },
        cap: { y: -6 },
        ...tail(-1.9, 0.5),
        eyeBack: { y: -2 },
        eyeFront: { y: -2 },
      },
      steps: 4,
      next: [
        {
          // It yawns. Its arms go out, it leans back, and all the air goes in.
          after: WINDUP.yawns,
          steps: 25,
          ease: creep,
          pose: {
            ...BARE,
            body: { x: -8, tall: 0.42, wide: 0.28, turn: -0.3 },
            mouth: { y: 0, wide: 0.15, tall: 0.3 },
            eyeBack: { x: -3, y: -12 },
            eyeFront: { x: 3, y: -12 },
            armBack: { turn: 0.4, wide: 0.5 },
            armFront: { turn: -0.55, wide: 0.55 },
            footBack: { turn: -0.35, tall: -0.1 },
            footFront: { turn: -0.2 },
            cap: { x: -5, y: -6, turn: -0.2, tall: -0.25, wide: -0.15 },
            ...tail(-2.5, 0.6),
          },
        },
        {
          // It shuts its mouth on it, and stands back on one foot, to throw itself over.
          after: WINDUP.holds,
          steps: 9,
          ease: overshoot,
          pose: {
            ...BARE,
            body: { x: -7, tall: 0.32, wide: 0.37, turn: -0.5 },
            cheekBack: {},
            cheekFront: {},
            mouth: { y: 4 },
            eyeBack: { x: -2, y: -7, wide: -0.15, tall: -0.2 },
            eyeFront: { x: 1, y: -7, wide: -0.15, tall: -0.2 },
            armBack: { turn: -0.9, x: 4 },
            armFront: { turn: 1.1, x: -4 },
            footBack: { turn: -0.75 },
            footFront: { turn: -0.65, wide: 0.15 },
            cap: { x: -4, y: -5, tall: -0.25, wide: -0.15 },
            ...tail(-1.95, 0.9),
          },
        },
        {
          // It nods its cap down over its eyes: the last sign.
          after: WINDUP.nods,
          steps: 8,
          ease: overshoot,
          pose: {
            ...BARE,
            body: { x: -10, tall: 0.12, wide: 0.44, turn: -0.62 },
            cheekBack: {},
            cheekFront: {},
            mouth: { y: 3 },
            eyeBack: { x: -1, y: -2, wide: -0.15, tall: -0.1 },
            eyeFront: { x: 1, y: -2, wide: -0.15, tall: -0.1 },
            armBack: { turn: -1.3, x: 4 },
            armFront: { turn: 1.5, x: -4 },
            footBack: { turn: -0.4 },
            footFront: { turn: -0.9, wide: 0.25 },
            cap: { x: 9, y: 17, turn: 0.16, tall: -0.25, wide: 0.05 },
            ...tail(0.5, 0.1),
          },
        },
      ],
    },
    strike: {
      pose: {
        ...BARE,
        smear: {},
        body: { y: -4 },
        mouth: { y: 2 },
        eyeBack: { y: -3, wide: -0.2, tall: -0.2 },
        eyeFront: { y: -3, wide: -0.2, tall: -0.2 },
        // They trail after it as it goes round.
        armBack: { x: 2, y: 2, turn: -0.45 },
        armFront: { x: -2, y: 2, turn: -0.45 },
        footBack: { x: 2, y: -2, turn: -0.45 },
        footFront: { x: -2, y: -2, turn: -0.45 },
        cap: { x: 2, y: 5, tall: -0.2 },
        tailTop: { turn: -2.9, wide: -0.2 },
        tailEnd: { turn: -0.1, wide: -0.15 },
      },
      steps: 4,
    },
    rest: {
      // All air is out of it at once.
      pose: {
        ...BARE,
        feather0: {},
        feather1: {},
        feather2: {},
        body: { y: 26, tall: -0.6, wide: 0.26 },
        armBack: { turn: -0.9, wide: 0.2 },
        armFront: { turn: 0.9, wide: 0.2 },
        footBack: { turn: 0.5, wide: 0.1 },
        footFront: { turn: -0.5, wide: 0.1 },
        cap: { y: 2, tall: 0.1 },
        ...tail(-1.4, 0.2),
      },
      steps: 3,
      next: [
        {
          after: 6,
          steps: 8,
          ease: easeOut,
          pose: {
            ...BARE,
            feather0: {},
            feather1: {},
            feather2: {},
            tongue: {},
            body: { y: 16, tall: -0.28, wide: 0.12 },
            armBack: { turn: -1.2 },
            armFront: { turn: 1.2 },
            footBack: { turn: 0.4 },
            footFront: { turn: -0.4 },
            cap: { x: -14, y: 4, turn: -0.45 },
            ...tail(2.9, -0.7),
          },
        },
        {
          // It tugs its cap straight, and is gone again.
          after: DOZES,
          steps: 20,
          ease: swingOver,
          pose: {
            ...BARE,
            body: { y: 10, tall: -0.1, wide: 0.05, turn: 0.05 },
            armBack: { turn: 0.6 },
            armFront: { turn: -0.9 },
            footBack: { turn: 0.25 },
            footFront: { turn: -0.25 },
            cap: { y: 2, turn: 0.06 },
            ...tail(-0.5, 1),
          },
        },
      ],
    },
  },
  stirs: stirFortywink,
  glow: { color: "#a88a6a", floor: "#ffe8b0" },
  splinters: [LINEN, LINEN_LIGHT, CAP, CAP_LIGHT, DOWN],
}
