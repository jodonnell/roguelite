import { clamp } from "@/src/sim/between"
import { HAIL, HAIL_STEPS, TRICK } from "@/src/sim/champions/champion"
import { MEASURES } from "@/src/sim/champions/tapewyrm"
import type { Foe } from "@/src/sim/foes/foe"
import {
  AIMS,
  CRAWL_SPEED,
  inchOf,
  INCH_STEPS,
  LONGEST,
  PULLS,
  TAPE_UP,
  tapeOf,
  WIDTH,
} from "@/src/sim/foes/tapewyrm"
import {
  createPoser,
  type Ease,
  easeIn,
  easeOut,
  type Numbers,
  overshoot,
  swingOver,
} from "../pose"
import type { FoeGlass } from "./figure"
import { type Flinch, flinchOf, SPRINGY, toss } from "./flinch"

/*
 * How a Tapewyrm holds itself. Its rolls lie along a line from its hind feet to its front
 * feet: a hoop as it takes aim, a ramp as its tape pulls at it. Each roll comes after that
 * line by itself, so that no two of them ever stop at once.
 */

/** So large are its parts in a room. */
export const TAPEWYRM_SCALE = 1.2
/** Its tape comes out in pieces of this length. */
export const LONG = 50
export const PIECES = Math.ceil(LONGEST / TAPEWYRM_SCALE / LONG) + 1
export const ROLLS = 7
/** So high over the floor is the middle of a roll. */
export const ROLL_UP = 29
/** From one roll to the next, if none is squeezed or stretched. */
const APART = 28

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** All by which it holds itself, in the units of its glass. */
type Name =
  /** Where its hind feet and its front feet are. */
  | "rear"
  | "front"
  /** How high its back goes up between them, and its tail end and its neck. */
  | "hump"
  | "lift"
  | "neck"
  /** Where its head is from its first roll, and how far it is turned down. */
  | "ahead"
  | "up"
  | "nod"
  /** How far its mouth is open, and how far its tape looks out of that. */
  | "jaw"
  | "out"
  /** How flat all of it lies, and how far out of line its rolls are. */
  | "flat"
  | "mess"

const STAND: Numbers<Name> = {
  rear: -90,
  front: 45,
  hump: 2,
  lift: 0,
  neck: 15,
  ahead: 18,
  up: 13,
  nod: -0.04,
  jaw: 0,
  out: 0,
  flat: 0,
  mess: 0,
}

type Key = Readonly<{
  /** From this step of its mood on. */
  after: number
  steps: number
  ease: Ease
  hold: Partial<Numbers<Name>>
}>

/** In three pulls, and a rest after each: it is heavy work. */
const PULLED = 3
const pulls: Ease = (part) => {
  const at = Math.min(part, 0.999) * PULLED
  return (Math.floor(at) + easeOut(Math.min(1, (at % 1) * 1.7))) / PULLED
}

/** It holds its mouth where its tape comes out, low over the floor. */
const AIMING = { neck: 0, up: 14, nod: 0.02 }

const KEYS: Readonly<Record<string, readonly Key[]>> = {
  idle: [{ after: 0, steps: 22, ease: swingOver, hold: {} }],
  windup: [
    {
      // It starts: its head flies up.
      after: 0,
      steps: 5,
      ease: easeOut,
      hold: { neck: 24, nod: -0.34, ahead: 12, rear: -92 },
    },
    {
      // Its hind feet come all the way up to its front feet, and its back is a hoop.
      after: AIMS.gathers,
      steps: AIMS.arched - AIMS.gathers,
      ease: overshoot,
      hold: { ...AIMING, rear: -50, front: 32, hump: 60, ahead: 24, nod: 0.12 },
    },
    {
      after: AIMS.arched,
      // It backs away from where it is going to go, as far as it can.
      steps: AIMS.tells - AIMS.arched,
      ease: pulls,
      hold: {
        ...AIMING,
        rear: -72,
        front: 2,
        hump: 79,
        ahead: 16,
        up: 18,
        nod: 0.2,
        jaw: 0.16,
      },
    },
    {
      // Its head goes back, and its mouth is as wide as it gets.
      after: AIMS.tells,
      steps: 7,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -72,
        front: -8,
        hump: 84,
        neck: 16,
        ahead: -10,
        up: 42,
        nod: -0.62,
        jaw: 1.1,
      },
    },
  ],
  strike: [
    {
      // The hoop comes down, and all that was in it goes ahead.
      after: 0,
      steps: 4,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -99,
        front: 54,
        hump: -3,
        ahead: 32,
        nod: 0.08,
        jaw: 0.9,
        flat: 0.24,
      },
    },
    {
      after: 5,
      steps: 12,
      ease: overshoot,
      hold: {
        ...AIMING,
        rear: -90,
        front: 46,
        hump: 5,
        ahead: 24,
        jaw: 0.62,
      },
    },
  ],
  "windup reel": [
    {
      // The tape has caught, and gives it a jolt.
      after: 0,
      steps: 4,
      ease: easeOut,
      hold: { ...AIMING, front: 58, ahead: 32, jaw: 0.5, nod: 0.06 },
    },
    {
      // It digs its feet in, and leans back against it.
      after: PULLS.digs,
      steps: 13,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -92,
        front: 6,
        hump: 22,
        ahead: 22,
        up: 15,
        jaw: 0.4,
        nod: -0.06,
      },
    },
    {
      // But the tape is stronger, and has its tail end go up.
      after: PULLS.heaves,
      steps: PULLS.heaved - PULLS.heaves,
      ease: overshoot,
      hold: {
        ...AIMING,
        rear: -74,
        front: 34,
        lift: 92,
        ahead: 28,
        jaw: 0.4,
        nod: 0.1,
      },
    },
    {
      after: PULLS.tells,
      steps: 7,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -60,
        front: 20,
        lift: 112,
        hump: 8,
        ahead: 22,
        up: 18,
        jaw: 0.75,
        nod: -0.06,
      },
    },
  ],
  "strike reel": [
    {
      after: 0,
      steps: 5,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -98,
        front: 52,
        hump: -1,
        lift: 3,
        ahead: 28,
        jaw: 0.5,
        flat: 0.24,
      },
    },
  ],
  rest: [
    {
      // All its breath is gone: it lies on its chin.
      after: 0,
      steps: 16,
      ease: easeOut,
      hold: {
        ahead: 13,
        neck: -3,
        up: 11,
        nod: 0.07,
        jaw: 0.4,
        flat: 0.3,
        hump: -2,
      },
    },
  ],
  "rest reel": [
    {
      // It runs into the wall, and its tail end comes after.
      after: 0,
      steps: 4,
      ease: easeOut,
      hold: {
        neck: 2,
        rear: -40,
        front: 52,
        hump: 46,
        ahead: 8,
        up: 14,
        nod: -0.2,
        jaw: 0.3,
      },
    },
    {
      after: 6,
      steps: 18,
      ease: overshoot,
      hold: {
        rear: -88,
        front: 40,
        neck: -3,
        ahead: 13,
        up: 11,
        nod: 0.09,
        jaw: 0.5,
        flat: 0.32,
        hump: -2,
      },
    },
  ],
  "rest snapped": [
    {
      // What is left of the tape flies back into its mouth.
      after: 0,
      steps: 5,
      ease: easeOut,
      hold: {
        rear: -70,
        front: 20,
        hump: 32,
        neck: 30,
        ahead: 0,
        nod: -0.7,
        jaw: 0.9,
      },
    },
    {
      // And it comes down in a heap.
      after: 7,
      steps: 9,
      ease: easeIn,
      hold: {
        rear: -84,
        front: 40,
        neck: -4,
        ahead: 14,
        up: 14,
        nod: 0.13,
        jaw: 0.35,
        flat: 0.42,
        mess: 1,
        hump: -2,
      },
    },
    {
      // It pulls itself together again.
      after: 98,
      steps: 20,
      ease: swingOver,
      hold: { neck: 2, up: 8, nod: 0, jaw: 0.1, hump: 14, rear: -80 },
    },
  ],
  // It bows, and then it measures whoever it greets.
  "idle hail": [
    {
      after: 0,
      steps: 14,
      ease: overshoot,
      hold: { front: 26, neck: 50, hump: 2, ahead: 10, nod: -0.1 },
    },
    {
      after: 18,
      steps: 5,
      ease: easeOut,
      hold: { front: 40, neck: 34, ahead: 26, nod: 0.05, jaw: 0.7, out: 125 },
    },
    {
      after: 34,
      steps: 6,
      ease: overshoot,
      hold: { front: 20, neck: 46, ahead: 8, nod: -0.24 },
    },
  ],
  "windup trick": [
    {
      // Both ends of its tape are about to run out, so both ends of it go up.
      after: 0,
      steps: 6,
      ease: easeOut,
      hold: { rear: -66, front: 30, hump: 22, neck: 0, ahead: 20, nod: 0.16 },
    },
    {
      after: 7,
      steps: 24,
      ease: overshoot,
      hold: {
        rear: -92,
        front: 42,
        // Its belly stays on the floor.
        hump: -48,
        lift: 118,
        neck: 112,
        ahead: 10,
        up: 18,
        nod: -0.12,
        jaw: 0.3,
      },
    },
    {
      // They go back, as far as they can be bent, and its mouth is wide open.
      after: MEASURES.tells,
      steps: 7,
      ease: easeOut,
      hold: {
        rear: -74,
        front: 20,
        hump: -55,
        lift: 138,
        neck: 130,
        ahead: -4,
        up: 24,
        nod: -0.42,
        jaw: 1,
      },
    },
  ],
  "strike trick": [
    {
      after: 0,
      steps: 4,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -97,
        front: 54,
        hump: -3,
        ahead: 30,
        jaw: 0.7,
        flat: 0.26,
      },
    },
  ],
  "windup haul": [
    {
      // The tape is fast at the wall, and gives it a jolt.
      after: 0,
      steps: 4,
      ease: easeOut,
      hold: { ...AIMING, front: 58, ahead: 32, jaw: 0.5, nod: 0.06 },
    },
    {
      // It digs its feet in, and sits back against it.
      after: 5,
      steps: 20,
      ease: overshoot,
      hold: {
        ...AIMING,
        rear: -60,
        front: 0,
        hump: 72,
        ahead: 22,
        up: 15,
        jaw: 0.4,
        nod: -0.1,
      },
    },
    {
      after: MEASURES.tugs,
      steps: 7,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -66,
        front: -10,
        hump: 80,
        ahead: 22,
        up: 24,
        jaw: 1,
        nod: -0.42,
      },
    },
  ],
  "strike haul": [
    {
      after: 0,
      steps: 5,
      ease: easeOut,
      hold: {
        ...AIMING,
        rear: -108,
        front: 56,
        hump: -2,
        lift: 6,
        ahead: 32,
        jaw: 0.5,
        flat: 0.28,
      },
    },
  ],
}

/** What a lord does with its tape: first it lets that out, and then it hauls itself along. */
export const actOf = ({ attack, reign }: Foe) =>
  attack === TRICK && reign?.beat ? "haul" : attack

const keyOf = (foe: Foe) => {
  const { mood, attack, isAsleep, reign } = foe
  const does = isAsleep ? "rest" : mood
  const moodSteps =
    attack === HAIL ? HAIL_STEPS - (reign?.hails ?? 0) : foe.moodSteps
  const name =
    [`${does} ${actOf(foe)}`, does].find((one) => one in KEYS) ?? "idle"
  const keys = KEYS[name]
  const i = Math.max(
    0,
    keys.filter(({ after }) => moodSteps >= after).length - 1,
  )
  return { ...keys[i], name: `${name} ${i}` }
}

type Node = { x: number; y: number; vx: number; vy: number }

const TURNS = 14
/** It is never flat, however it is turned. */
const THIN = 0.4
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]

const startWith = (foe: Foe) => ({
  poser: createPoser<Name>(STAND),
  rolls: lineOf(STAND).map(({ x, y }): Node => ({ x, y, vx: 0, vy: 0 })),
  facing: foe.facing,
  sinceTurn: TURNS,
  /** How much it crawls, from 0 to 1. */
  crawls: 0,
})
const bodies = new WeakMap<Foe, ReturnType<typeof startWith>>()

const swing = (part: number) => part * part * (3 - 2 * part)
/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 3 * Math.sin((Math.PI * (at - from)) / (to - from)) ** 2)

/** In which step of its round it is, as it has nothing to do. */
const ROUND = 430
/** An itch goes up its back in this many steps, twice, and its thimble jumps for it. */
const ITCH = { from: 284, steps: 46, high: 15 }
const itchOf = (time: number): number | null => {
  const since = (time % ROUND) - ITCH.from
  return since < 0 || since > ITCH.steps * 2
    ? null
    : (since % ITCH.steps) / ITCH.steps
}

const SAMPLES = 24
type Place = Readonly<{ x: number; y: number }>

/** Where its rolls belong, all equally far apart, from the hindmost on. */
const lineOf = (hold: Numbers<Name>): Place[] => {
  const { rear, front, hump, lift, neck } = hold
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const part = i / SAMPLES
    const turn = Math.PI * part
    return {
      x: (rear + front) / 2 - ((front - rear) / 2) * Math.cos(turn),
      y:
        -ROLL_UP -
        hump * Math.sin(turn) -
        lift * (1 - part) ** 1.3 -
        neck * part ** 4,
    }
  })
  const far = [0]
  for (let i = 1; i < points.length; i += 1) {
    const [a, b] = [points[i - 1], points[i]]
    far.push(far[i - 1] + Math.hypot(b.x - a.x, b.y - a.y))
  }
  const all = far[SAMPLES]
  let at = 1
  return Array.from({ length: ROLLS }, (_, i) => {
    const wanted = (all * i) / (ROLLS - 1)
    while (at < SAMPLES && far[at] < wanted) at += 1
    const part = (wanted - far[at - 1]) / Math.max(1e-6, far[at] - far[at - 1])
    const [a, b] = [points[at - 1], points[at]]
    return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part }
  })
}

/** What it does by itself while it stands there, or is out of breath. */
const habitsOf = (
  foe: Foe,
  time: number,
  crawls: number,
): Partial<Record<Name, number>> & { shakes?: number } => {
  const { mood, moodSteps, attack } = foe
  if (foe.isAsleep) return { hump: Math.sin(time * 0.05) * 3 }
  if (mood === "idle") {
    const inch = inchOf(foe) * crawls
    const still = attack === HAIL ? 0 : 1 - crawls
    const at = time % ROUND
    const measures = during(at, 30, 110) * still
    const rears = during(at, 130, 275) * still
    const shakes = during(at, 320, 390) * still
    // Out with its tape, and back with a snap.
    const tongue = at > 54 && at < 96 ? Math.min(1, (at - 54) / 6) : 0
    // Up on its hind feet, and it feels about for the next leaf, as they all do.
    const feels = Math.sin((at - 130) * 0.13) * rears
    return {
      hump: inch * 34 + Math.sin(time * 0.055) * 1.6 + shakes * 5,
      neck:
        Math.sin(time * 0.055 - 0.8) * 1.5 +
        rears * 27 +
        feels * 4 -
        measures * 12 -
        inch * 6,
      nod:
        measures * 0.14 -
        rears * 0.1 +
        Math.cos((at - 130) * 0.13) * rears * 0.26 +
        Math.sin(time * 0.055 - 1.4) * 0.02,
      ahead: -inch * 4 - rears * 6 + feels * 9,
      front: -rears * 16 + feels * 6,
      rear: rears * 10,
      jaw: tongue * still * 0.34,
      out: tongue * still * 26,
      shakes,
    }
  }
  if (mood === "windup" && attack !== "fitting") {
    const isReel = attack === "reel"
    const from = isReel ? PULLS.heaved : AIMS.arched
    const held = clamp((moodSteps - from) / 20, 0, 1)
    const sways = Math.sin(moodSteps * 0.36) * held
    // It sinks before each of its three pulls.
    const { arched, tells } = AIMS
    const pulled = ((moodSteps - arched) / (tells - arched)) * PULLED
    const isPulling = !isReel && pulled >= 0 && pulled < PULLED
    const heaves = isPulling ? Math.sin(Math.PI * (pulled % 1)) ** 4 : 0
    return {
      hump: isReel ? 0 : Math.sin(moodSteps * 1.5) * held * 2 - heaves * 9,
      lift: isReel ? sways * 4 : 0,
      rear: isReel ? sways * 2 : sways * 4,
      front: isReel ? 0 : sways * 4,
      shakes: held,
    }
  }
  if (mood === "strike" && attack === "") {
    // Its tape pulls it along, and it is jerked back and forth on its feet by that.
    const jerks = Math.cos(moodSteps * 0.62) * Math.exp(-moodSteps / 13)
    return {
      hump: moodSteps > 4 ? (1 - jerks) * 9 : 0,
      front: moodSteps > 4 ? jerks * 9 : 0,
      nod: Math.sin(moodSteps * 1.3) * 0.05,
      shakes: 1,
    }
  }
  if (mood === "rest") {
    if (isSlurping(foe)) {
      // It has to eat all of that again, and nods with each bite.
      const bites = Math.max(0, Math.sin((moodSteps / GULPS_EVERY) * Math.PI))
      return {
        neck: bites * 10,
        nod: -bites * 0.3,
        up: bites * 3,
        hump: bites * 5,
      }
    }
    const pants = Math.sin(moodSteps * 0.24)
    const hics = hiccupOf(foe)
    // It has run into the wall, and its head goes round and round.
    const reels = attack === "reel" ? clamp((58 - moodSteps) / 30, 0, 1) : 0
    const round = moodSteps * 0.27
    return {
      ahead: Math.cos(round) * reels * 8,
      up: Math.sin(round) * reels * 6,
      neck: pants * 4 + hics * 10,
      jaw: pants * 0.22 + hics * 0.5,
      nod: -pants * 0.05 - hics * 0.35 + Math.sin(round - 0.8) * reels * 0.16,
      hump: pants * 3 + hics * 20,
      front: -hics * 12,
      out: hics * 20,
    }
  }
  return {}
}

/** So many steps it takes for a bite of its tape. */
const GULPS_EVERY = 13
/** Its tape comes back to it, and it has to swallow all of it. */
const isSlurping = (foe: Foe) =>
  foe.mood === "rest" && foe.attack === "" && tapeOf(foe) > 1
/** When it was too much at once. Each is over in so many steps. */
const HICCUPS = [56, 69] as const
const HICCUP_STEPS = 9
const hiccupOf = ({ mood, moodSteps, attack }: Foe) =>
  mood === "rest" && attack === ""
    ? Math.max(
        ...HICCUPS.map((from) => {
          const part = (moodSteps - from) / HICCUP_STEPS
          return part < 0 || part > 1 ? 0 : Math.sin(Math.PI * part ** 0.6)
        }),
      )
    : 0

/** How much its rolls swell now, one after the other: its tape goes through them. */
const swellOf = (foe: Foe, i: number, time: number): number => {
  const { mood, moodSteps, attack } = foe
  const lump = (at: number) => Math.exp(-(((i - at) / 0.75) ** 2))
  if (mood === "windup" && attack !== "reel") {
    // Twice, and the second time it ends in its cheeks as its head goes back.
    const { arched, tells } = AIMS
    const first = ((moodSteps - arched + 8) / 16) * (ROLLS + 1) - 1
    const second = ((moodSteps - tells + 14) / 15) * (ROLLS + 1) - 1
    return 0.24 * lump(first) + 0.26 * lump(second)
  }
  if (mood === "idle") return Math.sin(time * 0.06 + i * 0.75) * 0.05
  if (isSlurping(foe) || (mood === "rest" && attack === "" && moodSteps < 54)) {
    // Each bite goes down all of it, to its very end.
    const down = (step: number) => ROLLS - (step / GULPS_EVERY) * 3.2
    const step = moodSteps % GULPS_EVERY
    return 0.5 * (lump(down(step)) + lump(down(step + GULPS_EVERY)))
  }
  if (mood === "rest") return Math.sin(moodSteps * 0.24 - (6 - i) * 0.55) * 0.13
  // All that tape comes from somewhere: it runs up through it, lump after lump.
  if (mood === "strike" && attack === "")
    return Math.sin(moodSteps * 1.15 - i * 1.25) * 0.2
  if (mood === "strike" && attack === "reel")
    return Math.sin(moodSteps * 0.9 + i * 1.1) * 0.08
  return 0
}

/** What sits on it rattles even as it strikes. */
const FLINCHES = { ...SPRINGY, inAttack: { windup: 1, strike: 1 } }

/** All of it is pushed together, as a concertina is, and its head flies up. */
const flinches = (flinch: Flinch): Partial<Record<Name, number>> => {
  const thrown = flinch.much
  const drawn = toss(flinch, 15)
  return {
    hump: drawn * 34,
    rear: drawn * 22 + thrown * flinch.away * 6,
    front: thrown * flinch.away * 14 - drawn * 10,
    neck: thrown * 7,
    ahead: -Math.abs(thrown) * 12,
    nod: -thrown * 0.6,
    jaw: Math.abs(thrown) * 0.7,
    // What it had in its mouth looks out.
    out: toss(flinch, 10) * 24,
  }
}

/** What sits on it loosely swings faster than it does, and for longer. */
const swings = ({ age, hard }: Flinch, pace: number) =>
  hard * Math.cos((age - 1) * pace) * Math.exp(-(age - 1) / 11)

/** What sits on it loosely goes up, and comes down as it likes. */
const rattled = (flinch: Flinch): Pose => ({
  thimble: { y: -toss(flinch, 17) * 16, turn: -swings(flinch, 0.3) * 0.9 },
  ...Object.fromEntries(
    [1, 2, 3, 4, 5].map((i) => [
      `pin${i}`,
      { turn: swings(flinch, 0.5 + i * 0.05) * (i % 2 ? 1.1 : -0.9) },
    ]),
  ),
  browNear: { y: -toss(flinch, 20) * 6 },
  browFar: { y: -toss(flinch, 20) * 6 },
})

/** How wide it is as it turns round, as all of it goes through the middle. */
const wideOf = (since: number, isAtOnce: boolean): number => {
  const part = isAtOnce ? 1 : clamp(since / TURNS, 0, 1)
  const way = -Math.cos(Math.PI * swing(part))
  const wide = Math.abs(way) < THIN ? THIN * (way < 0 ? -1 : 1) : way
  return wide / (NARROWED[since] ?? 1)
}

/** How large a pixel of the room is in its glass. */
export const unitsOf = ({ width }: Foe) => WIDTH / width / TAPEWYRM_SCALE

/**
 * Its tape from its mouth to its tip, piece by piece. It lies still where it is, and
 * is swallowed at the other end.
 */
export const layTape = (
  name: string,
  from: number,
  tip: number,
  y: number,
  hums = 0,
  way: 1 | -1 = 1,
): Pose =>
  Object.fromEntries(
    Array.from({ length: PIECES }, (_, i) => {
      const end = tip - i * LONG
      const start = Math.max(from, end - LONG)
      const long = end - start
      if (long <= 0) return [`${name}${i}`, { wide: -1, tall: -1, y }]
      const hum = hums ? Math.sin(hums * 2.4 + i * 0.45) * 1.6 : 0
      const x = way > 0 ? start : -end
      return [`${name}${i}`, { x, y: y + hum, wide: long / LONG - 1 }]
    }),
  )

/** With its neck this far up its front feet still stand on the floor. */
const REARS_FROM = 32

const HIDDEN = { wide: -1, tall: -1 }

export const stirTapewyrm: Stirs = ({ foe, time, ahead }) => {
  const body = bodies.get(foe) ?? startWith(foe)
  bodies.set(foe, body)
  const { mood, moodSteps, attack } = foe
  if (body.facing !== foe.facing) {
    body.facing = foe.facing
    body.sinceTurn = 0
  } else body.sinceTurn += 1
  const isCrawling = mood === "idle" && Math.abs(ahead) > 0.5
  body.crawls += ((isCrawling ? 1 : 0) - body.crawls) * 0.14

  const { hold: aim, name, steps, ease } = keyOf(foe)
  const posed = body.poser({
    key: name,
    pose: { ...STAND, ...aim },
    steps,
    ease,
  })
  const { shakes = 0, ...habits } = habitsOf(foe, time, body.crawls)
  const hold: Record<Name, number> = { ...posed }
  for (const [key, by] of Object.entries(habits)) hold[key as Name] += by
  const flinch = flinchOf(foe, time, FLINCHES)
  if (flinch && mood !== "strike")
    for (const [key, by] of Object.entries(flinches(flinch)))
      hold[key as Name] += by
  const folds = body.sinceTurn < TURNS ? during(body.sinceTurn, 0, TURNS) : 0
  hold.rear += folds * 30
  hold.front -= folds * 16
  hold.hump += folds * 30
  // It crawls by drawing both ends together, and its feet stay where they are.
  const inch = mood === "idle" ? inchOf(foe) * body.crawls : 0
  const drawn = (CRAWL_SPEED * INCH_STEPS) / 2 / TAPEWYRM_SCALE
  hold.front -= inch * drawn
  hold.rear += inch * drawn

  const line = lineOf(hold)
  const isFast = mood === "strike"
  const pose: Pose = {}
  const itch = mood === "idle" && !flinch ? itchOf(time) : null
  const itches = attack === HAIL ? 0 : 1 - body.crawls
  const itchAt = (itch ?? -1) * (ROLLS + 3) - 1.5
  const itchOn = (i: number) =>
    itch === null ? 0 : Math.exp(-(((i - itchAt) / 0.95) ** 2)) * itches
  body.rolls.forEach((roll, i) => {
    const { x } = line[i]
    const y = line[i].y - itchOn(i) * ITCH.high
    const late = ROLLS - 1 - i
    const pull = isFast ? 0.6 - late * 0.045 : 0.34 - late * 0.02
    const keeps = isFast ? 0.45 : 0.56
    roll.vx = (roll.vx + (x - roll.x) * pull) * keeps
    roll.vy = (roll.vy + (y - roll.y) * pull) * keeps
    roll.x += roll.vx
    roll.y += roll.vy
  })
  // The blow runs through it, from one roll to the next.
  if (flinch && flinch.age % 2 === 1 && flinch.age < ROLLS * 2) {
    const i = (flinch.age - 1) / 2
    const roll = body.rolls[flinch.away < 0 ? ROLLS - 1 - i : i]
    roll.vy -= 19 * flinch.hard
    roll.vx += flinch.away * 7 * flinch.hard
  }
  body.rolls.forEach((roll, i) => {
    const before = body.rolls[Math.max(0, i - 1)]
    const after = body.rolls[Math.min(ROLLS - 1, i + 1)]
    const across = after.x - before.x
    const down = after.y - before.y
    const gap = Math.hypot(across, down) / (i % (ROLLS - 1) ? 2 : 1)
    const swell = swellOf(foe, i, time)
    // Its end rolls are smaller.
    const size = [0.8, 0.94, 1.03, 1.06, 1.04, 1, 0.94][i]
    const off = hold.mess * (i % 2 ? 1 : -1)
    ;(pose as Record<string, object>)[`roll${i}`] = {
      x: roll.x,
      y: Math.min(0, roll.y + ROLL_UP) + ROLL_UP * hold.flat - off * 3,
      turn: Math.atan2(down, Math.max(4, across)) + off * 0.3,
      wide: size * clamp(gap / APART, 0.86, 1.3) * (1 + swell * 0.7) - 1,
      tall: size * (1 - hold.flat) * (1 + swell) - 1,
    }
  })

  const first = body.rolls[ROLLS - 1]
  const last = body.rolls[0]
  const head = {
    x: first.x + hold.ahead,
    y: first.y - hold.up,
    turn: hold.nod,
  }
  const [cos, sin] = [Math.cos(head.turn), Math.sin(head.turn)]
  const inHead = (x: number, y: number) => ({
    x: head.x + x * cos - y * sin,
    y: head.y + x * sin + y * cos,
  })
  const open = Math.max(0, hold.jaw)

  const units = unitsOf(foe)
  const all = tapeOf(foe) * units
  const level = -TAPE_UP * units
  const mouth = inHead(-8, 9 + open * 7)
  const isOut = all > Math.max(0, mouth.x)
  const tip = isOut ? all : mouth.x + 56 + hold.out
  const y = isOut ? level : mouth.y
  const isShown = isOut || hold.out > 1
  const isTaut = attack === "reel" && mood === "windup"
  const isRunning =
    mood === "strike" &&
    attack === "" &&
    isOut &&
    all < Math.abs(foe.aimX - foe.x) * units
  const isFlying =
    mood === "strike" && (attack === "reel" || actOf(foe) === "haul")

  /** In the air its feet paddle, and on the floor only one end of it takes a step. */
  const phase = (moodSteps % INCH_STEPS) / INCH_STEPS
  const steps2 = Math.sin(phase * Math.PI * 2) * body.crawls
  const isIdle = mood === "idle" ? 1 : 0
  const offFloor = Math.max(0, -(last.y + ROLL_UP) - 3)
  /** Its front feet too, once it rears up higher than it ever holds its head. */
  const offFore = Math.max(0, -(first.y + ROLL_UP) - REARS_FROM)
  const paddles = clamp(offFloor / 30, 0, 1) + (isFlying ? 1 : 0)
  const foot = (x: number, up: number, late: number) => ({
    x,
    y: -up,
    turn:
      paddles * Math.sin(moodSteps * 0.75 + late) * 0.6 +
      (isFlying ? 0.9 : 0) +
      up * 0.03,
  })
  const hind = Math.max(0, steps2) * 11 * isIdle
  const fore = Math.max(0, -steps2) * 11 * isIdle
  const trails = isFlying ? 6 : 0
  const feet: Pose = {
    hindFar: foot(last.x + 15, offFloor + hind * 0.8 + trails, 2),
    hindNear: foot(last.x + 1, offFloor + hind + trails, 0),
    foreFar: foot(first.x + 6, offFore + fore * 0.8 + trails, 1),
    foreNear: foot(first.x - 9, offFore + fore + trails, 3),
  }
  const rattle = shakes * Math.sin(time * 1.3) * 0.5
  const glows = mood === "windup" && !isTaut ? swing(open) : 0

  const hics = hiccupOf(foe)
  return {
    ...pose,
    ...feet,
    ...(itch === null
      ? {}
      : { thimble: { y: -itchOn(ROLLS) * 13, turn: itchOn(ROLLS) * 0.35 } }),
    // Its thimble jumps as it starts.
    ...(mood === "windup" && attack === "" && moodSteps < 11
      ? { thimble: { y: -Math.sin((moodSteps / 11) * Math.PI) * 9 } }
      : {}),
    ...(hics > 0 ? { thimble: { y: -hics * 5, turn: -hics * 0.45 } } : {}),
    ...(flinch ? rattled(flinch) : {}),
    all: {
      // With its tape out it can't go round: that would swing it about.
      wide: wideOf(body.sinceTurn, mood !== "idle") - 1,
    },
    tail: {
      x: last.x - 6,
      y: last.y + 6,
      // It points where the last roll does, but never into the floor.
      turn:
        Math.sin(time * 0.07) * 0.16 +
        rattle +
        clamp(-offFloor / 90, -1, 0) * -0.5 +
        (isFlying ? -0.3 : 0),
    },
    head,
    jaw: { ...inHead(-6, 9 + open * 5), turn: head.turn + open * 0.46 },
    maw: {
      ...inHead(-4, 7),
      turn: head.turn + open * 0.22,
      tall: Math.min(1, open * 1.15) - 1,
    },
    ember: {
      ...inHead(30, 6 + open * 9),
      wide: glows * (1 + Math.sin(time * 0.9) * 0.1) - 1,
      tall: glows - 1,
    },
    ...layTape("tape", mouth.x, isShown ? tip : 0, y, isTaut ? moodSteps : 0),
    hook: isShown ? { x: tip, y } : HIDDEN,
    dash: isRunning
      ? { x: tip + 4, y }
      : isFlying
        ? {
            x: last.x + 30,
            y: -30,
            wide: 0.1 - clamp((moodSteps - 3) / 9, 0, 1) * 1.1,
            tall: 1.1 - clamp((moodSteps - 3) / 9, 0, 1) * 2.1,
          }
        : HIDDEN,
  }
}
