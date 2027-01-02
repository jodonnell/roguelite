import { letterOf, REST, WINDUP } from "@/src/sim/foes/alphabite"
import type { Foe } from "@/src/sim/foes/foe"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import {
  curl,
  dot,
  eyes,
  eyesIn,
  flourish,
  foot,
  HINGE,
  INK,
  INK_DEEP,
  INK_HIGH,
  LOOKS,
  LOWER,
  maw,
  PAPER,
  smear,
  swallowed,
  tongue,
  UPPER,
} from "./alphabiteGlass"
import { isTugging, stirAlphabite } from "./alphabiteStirs"
import type { FoeGlass } from "./figure"
import { winceOf } from "./flinch"

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** What its face says now: eyes lead, and the rest of it comes after. */
const lookOf = (foe: Foe): (typeof LOOKS)[number] => {
  const { mood, moodSteps, attack, isAsleep, looks } = foe
  if (isAsleep) return "shut"
  const wince = mood === "idle" && winceOf(foe)
  if (wince) return wince === "shut" ? "shut" : "dazed"
  switch (mood) {
    case "idle":
      if (attack === "ducks") return "shut"
      return attack === "leans" || looks > 0 ? "wide" : "calm"
    case "windup":
      return moodSteps < WINDUP.gathers + 4 ? "wide" : "angry"
    case "strike":
      return "angry"
    case "rest":
      if (moodSteps >= REST.pops) return "calm"
      // It squeezes them shut as it tugs.
      return isTugging(moodSteps) ? "shut" : "dazed"
  }
}

/** Its halves stand so far apart, each from where they meet. */
const gape = (up: number, down = 0, more: Pose = {}): Pose => {
  const wide = up + down
  return {
    ...more,
    upper: { turn: -up, ...more.upper },
    lower: { turn: down, ...more.lower },
    maw: {
      wide: Math.min(0, wide / 0.15 - 1),
      tall: Math.min(0.15, wide / 1.15 - 1),
      turn: (down - up) / 2 + 0.1,
      ...more.maw,
    },
    // It lies in there, and lolls out as soon as there is room.
    tongue: {
      wide: Math.min(0, wide / 0.9 - 1),
      tall: Math.min(0, wide / 0.4 - 1),
      ...more.tongue,
    },
  }
}
const SHUT = gape(0)
const GONE = { wide: -1, tall: -1 }

/** A letter that ran away from its word. */
export const alphabite: FoeGlass = {
  scale: 0.74,
  tells: true,
  parts: {
    smear: {
      isSeldom: true,
      at: [-14, -46],
      light: INK,
      shine: 0.3,
      glass: smear,
    },
    flourish: { at: [-27, -28], late: 0.22, points: 3.6, glass: flourish },
    curl: {
      on: "flourish",
      at: [-35, -11],
      late: 0.34,
      points: 4.6,
      glass: curl,
    },
    farFoot: { at: [-17, -14], isInner: true, glass: foot },
    letter: { at: [0, -14], late: 0.1 },
    maw: { on: "letter", at: [HINGE[0], HINGE[1]], isInner: true, glass: maw },
    swallowed: {
      on: "maw",
      isSeldom: true,
      light: "#7a8cff",
      shine: 0.5,
      glass: swallowed,
    },
    lower: {
      on: "letter",
      at: [HINGE[0], HINGE[1]],
      looks: { idle: LOWER.a, ...LOWER },
      wears: letterOf,
    },
    tongue: {
      on: "lower",
      at: [2, 2],
      isInner: true,
      late: 0.35,
      glass: tongue,
    },
    lowEye: {
      on: "lower",
      clings: true,
      isInner: true,
      blinks: true,
      looks: eyes(["low b"]),
      wears: (foe) =>
        letterOf(foe) === "b" ? eyesIn("low b", lookOf(foe)) : undefined,
    },
    upper: {
      on: "letter",
      at: [HINGE[0], HINGE[1]],
      late: 0.06,
      looks: { idle: UPPER.a, ...UPPER },
      wears: letterOf,
    },
    eyes: {
      on: "upper",
      clings: true,
      isInner: true,
      blinks: true,
      looks: eyes(["a", "b"]),
      wears: (foe) => {
        const letter = letterOf(foe)
        return letter === "i" ? undefined : eyesIn(letter, lookOf(foe))
      },
    },
    // The dot of an i is its head, and has never been fastened to it.
    dot: {
      on: "upper",
      at: [16, -35],
      late: 0.3,
      hops: 0.9,
      looks: { idle: dot },
      wears: (foe) => (letterOf(foe) === "i" ? "idle" : undefined),
    },
    dotEye: {
      on: "dot",
      clings: true,
      isInner: true,
      blinks: true,
      looks: eyes(["i"]),
      wears: (foe) =>
        letterOf(foe) === "i" ? eyesIn("i", lookOf(foe)) : undefined,
    },
    nearFoot: { at: [14, -14], glass: foot },
  },
  poses: {
    idle: {
      pose: {
        ...SHUT,
        swallowed: GONE,
        smear: GONE,
        flourish: { turn: -0.45 },
      },
      steps: 14,
      ease: swingOver,
    },
    asleep: {
      pose: {
        ...gape(0.08, 0),
        swallowed: GONE,
        smear: GONE,
        letter: { tall: -0.16, wide: 0.1, y: 8, turn: 0.1 },
        flourish: { turn: -0.7 },
        farFoot: { x: -8, tall: -0.4, y: 4 },
        nearFoot: { x: 8, tall: -0.4, y: 4 },
      },
      steps: 20,
    },
    // All lean away with the one that opens its mouth, and duck before it leaps.
    "idle leans": {
      pose: {
        ...SHUT,
        swallowed: GONE,
        smear: GONE,
        letter: { turn: -0.3, tall: 0.1, x: -5 },
        flourish: { turn: 0.5 },
        nearFoot: { turn: -0.45, x: 4 },
      },
      steps: 16,
      ease: swingOver,
    },
    "idle ducks": {
      pose: {
        ...SHUT,
        swallowed: GONE,
        smear: GONE,
        letter: { tall: -0.38, wide: 0.2, y: 9 },
        flourish: { turn: -0.6 },
        farFoot: { x: -7, tall: -0.4, y: 4 },
        nearFoot: { x: 7, tall: -0.4, y: 4 },
      },
      steps: 6,
      ease: easeOut,
    },
    windup: {
      // It starts: on its toes, with its flourish on end.
      pose: {
        ...gape(0.1),
        swallowed: GONE,
        smear: GONE,
        letter: { tall: 0.2, wide: -0.12, y: -6, turn: 0.08 },
        flourish: { turn: 0.5 },
        curl: { turn: -1.5 },
        dot: { y: -10 },
      },
      steps: 6,
      ease: overshoot,
      next: [
        {
          // It throws its mouth open, and leans away from where it will go.
          after: WINDUP.gathers,
          pose: {
            ...gape(0.72, 0.1, {
              upper: { wide: 0.12, tall: 0.1 },
              lower: { wide: 0.15, tall: 0.05 },
              maw: { wide: 0.15 },
            }),
            swallowed: { wide: -0.45, tall: -0.45 },
            smear: GONE,
            letter: { turn: -0.14, x: -4, y: -3 },
            flourish: { turn: -0.35, wide: 0.15, tall: 0.1 },
            curl: { turn: -0.9 },
            farFoot: { x: -12, turn: 0.15 },
            nearFoot: { x: 8, turn: -0.3 },
          },
          steps: 15,
          ease: swingOver,
        },
        {
          // It holds it open, and wider and wider.
          after: WINDUP.holds,
          pose: {
            ...gape(1.12, 0.24, {
              upper: { wide: 0.6, tall: 0.6 },
              lower: { wide: 0.45, tall: 0.18 },
              maw: { wide: 0.45 },
            }),
            swallowed: { wide: -0.05, tall: -0.05 },
            smear: GONE,
            letter: { turn: -0.2, x: -8, y: -6 },
            flourish: { turn: -0.5, wide: 0.25, tall: 0.15 },
            curl: { turn: -1.2 },
            farFoot: { x: -14, turn: 0.2 },
            nearFoot: { x: 10, turn: -0.5 },
          },
          steps: WINDUP.rings - WINDUP.holds,
          ease: swingOver,
        },
        {
          // It rings: down it goes, like a key, with its flourish straight up.
          after: WINDUP.rings,
          pose: {
            ...gape(1.1, 0.05, {
              upper: { wide: 0.3, tall: 0.1 },
              lower: { wide: 0.3, tall: -0.25 },
              maw: { wide: 0.25 },
            }),
            swallowed: { wide: 0.12, tall: 0.15 },
            smear: GONE,
            letter: { turn: 0.03, x: -22, y: 9, tall: -0.24, wide: 0.12 },
            flourish: { turn: 1.1, wide: 0.3, tall: 0.1 },
            curl: { turn: -1.25, wide: 0.1, tall: 0.15 },
            farFoot: { x: -30, tall: -0.4, y: 4 },
            nearFoot: { x: 10, tall: -0.4, y: 4 },
          },
          steps: 7,
          ease: overshoot,
        },
      ],
    },
    strike: {
      // All of it is one long line, mouth first, and its flourish is drawn out behind it.
      pose: {
        ...gape(0.5, 0.25, {
          upper: { wide: 0.2, tall: -0.1 },
          lower: { wide: 0.08, tall: -0.1 },
          tongue: { turn: -0.7 },
        }),
        swallowed: { wide: -0.1, tall: -0.1 },
        smear: {},
        letter: { turn: -0.32, wide: 0.16, tall: -0.12 },
        flourish: { turn: -0.55, wide: 0.16, tall: -0.15 },
        curl: { turn: -1.3 },
        farFoot: { turn: 1.5, x: -16 },
        nearFoot: { turn: 1.25, x: -12 },
      },
      steps: 3,
      ease: easeOut,
      next: [
        {
          // At the top of its way it is nothing but a mouth.
          after: 5,
          pose: {
            ...gape(1.02, 0.5, {
              upper: { wide: 0.1, tall: 0.08 },
              lower: { wide: 0.1, tall: 0.1 },
              maw: { wide: 0.15 },
              tongue: { turn: -0.8 },
            }),
            swallowed: { wide: 0.2, tall: 0.2 },
            smear: GONE,
            letter: { turn: 0.3 },
            flourish: { turn: 0.35, wide: 0.1 },
            curl: { turn: -0.4 },
            farFoot: { turn: 0.5, x: -12, y: -6 },
            nearFoot: { turn: -0.5, x: 2, y: -4 },
          },
          steps: 5,
          ease: overshoot,
        },
        {
          // And down on it, with all of its teeth. They shut as they get there.
          after: 12,
          pose: {
            ...gape(0.42, 0.25, { upper: { wide: 0.15 } }),
            swallowed: { wide: -0.3, tall: -0.3 },
            smear: GONE,
            letter: { turn: 1, y: -8 },
            flourish: { turn: 0.9, wide: 0.25 },
            curl: { turn: -0.9 },
            farFoot: { turn: 1.7, y: -10, x: -6 },
            nearFoot: { turn: 1.5, y: -8 },
          },
          steps: 6,
          ease: easeIn,
        },
      ],
    },
    rest: {
      // Its teeth are in the floor, and the rest of it goes on.
      pose: {
        ...gape(0.34, 0.1),
        swallowed: GONE,
        smear: GONE,
        letter: { turn: 1.5, y: -14, x: -10 },
        flourish: { turn: 1.3, x: 16, y: -28 },
        curl: { turn: -0.3 },
        farFoot: { turn: 1.9, x: 2, y: -32 },
        nearFoot: { turn: 1.5, x: -30, y: -3 },
      },
      steps: 6,
      ease: overshoot,
      next: [
        {
          // It pops off, and comes down on its feet.
          after: REST.pops,
          pose: {
            ...gape(0.2, 0),
            swallowed: GONE,
            smear: GONE,
            letter: { turn: -0.2, tall: 0.12, y: -14 },
            flourish: { turn: 0.5 },
            farFoot: { turn: -0.4, y: -6 },
            nearFoot: { turn: -0.6, y: -6 },
          },
          steps: 6,
          ease: easeOut,
        },
      ],
    },
  },
  stirs: stirAlphabite,
  glow: { color: "#5a7af0", floor: "#a8c8ff" },
  splinters: [INK, INK_HIGH, INK_DEEP, PAPER],
}
