import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStrike } from "@/src/sim/foes/notarantula"
import { LAST_SIGN } from "@/src/sim/foes/notarantulaPens"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import { isEnding } from "./lastBreath"
import { isStartled } from "./notarantulaActs"
import {
  ARM,
  arcOf,
  bands,
  belly,
  BRASS,
  chest,
  curls,
  eyes,
  foreArm,
  head,
  hotSeal,
  INK,
  ink,
  knot,
  mouths,
  quill,
  spare,
  streaks,
  thread,
  upperArm,
  VELLUM,
  WAX,
} from "./notarantulaGlass"
import { legsIn, MIDDLE, nibOf } from "./notarantulaLegs"
import { SIZE, STARTLED_FOR, stirs } from "./notarantulaStirs"

const isBlow = ({ attack }: Foe) =>
  attack === "stab" || attack === "sign" || attack === "stamp"

/** What her eyes say, and not only by her mood. */
/** All of them at once, each behind its own glass. */
const BLINKS_EVERY = 46
const eyesOf = (foe: Foe): keyof typeof eyes => {
  const { attack, mood, moodSteps } = foe
  if (mood === "windup") {
    if (moodSteps < STARTLED_FOR) return "wide"
    return stepsToStrike(foe) <= LAST_SIGN ? "lit" : "cross"
  }
  if (mood === "strike") return isBlow(foe) ? "lit" : "sly"
  if (isEnding(foe)) {
    if (moodSteps < 10) return "wide"
    return moodSteps < 20 ? "dazed" : moodSteps < 40 ? "cross" : "asleep"
  }
  if (mood === "rest") {
    if (attack === "touched") return moodSteps % 64 < 40 ? "wide" : "glad"
    if (attack === "reels" || attack === "stamp") return "dazed"
    return moodSteps % 40 > 30 ? "asleep" : "tired"
  }
  if (attack === "wake") return "asleep"
  if (attack === "crack") return moodSteps < 20 ? "wide" : "cross"
  if (isStartled(foe)) return "wide"
  return moodSteps % BLINKS_EVERY > BLINKS_EVERY - 7 ? "asleep" : "idle"
}
const mouthOf = (foe: Foe): keyof typeof mouths => {
  const { attack, mood, moodSteps } = foe
  if (mood === "windup") {
    if (moodSteps < STARTLED_FOR) return "round"
    if (stepsToStrike(foe) <= LAST_SIGN) return "roars"
    // She reads it out, word for word.
    if (!isBlow(foe)) return moodSteps % 13 < 7 ? "says" : "idle"
    return attack === "stab" ? "roars" : "idle"
  }
  if (mood === "strike") return isBlow(foe) ? "roars" : "glad"
  if (isEnding(foe)) return moodSteps < 18 ? "round" : "glad"
  if (mood === "rest") {
    if (attack === "touched") return "glad"
    return attack === "reels" ? "round" : "pants"
  }
  if (attack === "wake") return moodSteps % 68 < 34 ? "round" : "idle"
  if (attack === "crack") return moodSteps < 20 ? "round" : "roars"
  return isStartled(foe) ? "round" : "idle"
}

const DOWN = Math.PI / 2
/** What she does in this mood is all in `notarantulaActs.ts`. */
const ACTED = { pose: {} } as const
const LOST = { isLost: true } as const
const ON_BODY = { ...LOST, on: "body" } as const
const ON_HEAD = { ...LOST, on: "head" } as const
const INKY = { ...LOST, light: "#7c90f4", shine: 0.4 } as const

/**
 * The notary of the castle, a spider whose legs are pens. What she hands out and what she
 * was left is in `src/draw/furniture/testament.ts`.
 */
export const notarantula: FoeGlass = {
  scale: SIZE,
  scatters: 2,
  gives: 0.6,
  glow: { color: "#ffd0f0", floor: "#e8a0e0" },
  parts: {
    streaks: { ...LOST, light: "#ff9ade", at: [0, -190], glass: streaks },
    thread: { ...LOST, isSeldom: true, at: [0, -330], glass: thread },
    body: { ...LOST, at: [0, -MIDDLE] },
    ...legsIn(false),
    farArm: {
      ...ON_BODY,
      at: [8, -28],
      late: 0.12,
      points: DOWN,
      glass: upperArm,
    },
    farFore: {
      ...LOST,
      on: "farArm",
      at: [0, ARM.upper],
      late: 0.16,
      points: DOWN,
      glass: foreArm,
    },
    belly: { ...ON_BODY, at: [-46, -8], late: 0.12, glass: belly },
    hotSeal: {
      ...LOST,
      on: "belly",
      light: "#ff9ade",
      shine: 0.7,
      at: [-20, -4],
      glass: hotSeal,
    },
    ...legsIn(true),
    chest: { ...ON_BODY, at: [16, -10], glass: chest },
    bands: {
      ...LOST,
      on: "chest",
      at: [6, -16],
      late: 0.2,
      points: DOWN,
      glass: bands,
    },
    head: { ...LOST, on: "chest", at: [6, -32], late: 0.1, glass: head },
    eyes: { ...ON_HEAD, at: [1, 0], looks: eyes, wears: eyesOf },
    mouth: { ...ON_HEAD, at: [1, 5], looks: mouths, wears: mouthOf },
    curls: { ...ON_HEAD, at: [1, 0], late: 0.14, glass: curls },
    farSpare: { ...LOST, on: "curls", at: [-9, -102], glass: spare },
    nearSpare: { ...LOST, on: "curls", at: [9, -102], glass: spare },
    knot: { ...LOST, on: "curls", at: [0, -98], hops: 0.05, glass: knot },
    nearArm: {
      ...ON_BODY,
      at: [38, -22],
      late: 0.1,
      points: DOWN,
      glass: upperArm,
    },
    nearFore: {
      ...LOST,
      on: "nearArm",
      at: [0, ARM.upper],
      late: 0.14,
      points: DOWN,
      glass: foreArm,
    },
    quill: { ...LOST, on: "nearFore", at: [0, ARM.fore - 8], glass: quill },
    nearInk: { ...INKY, on: "nearCPen", at: nibOf("nearC"), glass: ink },
    farInk: { ...INKY, on: "farCPen", at: nibOf("farC"), glass: ink },
    arc: { ...INKY, at: [0, 0], glass: arcOf(198, 300, 78) },
  },
  poses: { idle: ACTED, windup: ACTED, strike: ACTED, rest: ACTED },
  stirs,
  takes: LORDLY,
  winces: true,
  splinters: [WAX, VELLUM, BRASS, INK],
}
