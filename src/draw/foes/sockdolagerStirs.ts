import type { Foe } from "@/src/sim/foes/foe"
import {
  EMPTIED,
  GALE_STEPS,
  SOCK_FULL,
  SOCK_LAST_SIGN,
  SOCK_STARTS,
  SOCK_WINDUP,
} from "@/src/sim/foes/sockdolager"
import { clamp01, smoothFrom } from "../between"
import type { FoeGlass } from "./figure"
import { feel, onTop, recoil } from "./flinch"

type Stirs = NonNullable<FoeGlass["stirs"]>

const RINGS = [0, 1, 2, 3] as const
type Halves = readonly [number, number, number]
/** From its middle to its edge, at the front, the middle and the back of each ring. */
export const SLACK: readonly Halves[] = [
  [37, 39, 33],
  [33, 34, 28],
  [28, 29, 23],
  [23, 24, 18],
]
/** With all the air in, they are a ball. */
export const TAUT: readonly Halves[] = [
  [42, 66, 79],
  [79, 87, 88],
  [88, 85, 77],
  [77, 63, 42],
]
const GULPS = [0, 1, 2] as const
const GULP_EVERY = (SOCK_FULL - SOCK_STARTS - 4) / GULPS.length
/** A gulp is at the next ring so much later. */
const GOES_ON = 3.4

/** One hump, this wide, around 0. */
const hump = (value: number, wide: number) => Math.exp(-((value / wide) ** 2))

/** How full a ring is while it fills itself: a third with each gulp, from its end on. */
const fills = (ring: number, steps: number) =>
  GULPS.reduce<number>((sum, gulp) => {
    const comes = SOCK_STARTS + 10 + gulp * GULP_EVERY + (3 - ring) * 1.2
    return sum + smoothFrom(comes, comes + 7, steps) / GULPS.length
  }, 0)

/** A lump that runs down its neck. */
const lump = (ring: number, steps: number) =>
  GULPS.reduce<number>((sum, gulp) => {
    const comes = SOCK_STARTS + 4 + gulp * GULP_EVERY + ring * GOES_ON
    return sum + hump(steps - comes, 3.4)
  }, 0)

/** How much air is in a ring now, from 0 to 1, and a little more as it strains. */
const airIn = (ring: number, { mood, moodSteps }: Foe): number => {
  if (mood === "windup") {
    const strain = clamp01((moodSteps - SOCK_FULL) / (SOCK_WINDUP - SOCK_FULL))
    return fills(ring, moodSteps) + strain * 0.1
  }
  if (mood !== "strike") return 0
  // It is pressed out from its end, as a tube of paint is.
  const begins = 2 + (3 - ring) * 12
  return 1.1 * (1 - smoothFrom(begins, begins + 104, moodSteps))
}

/** Whether a ring is so full that it has to be another glass. */
export const isTaut = (ring: number, foe: Foe) => airIn(ring, foe) > 0.45

/** How much taller its glass has to be for so much air. */
const filled = (ring: number, foe: Foe) => {
  const [slack, taut] = [SLACK[ring][1], TAUT[ring][1]]
  const half = slack + (taut - slack) * airIn(ring, foe)
  return half / (isTaut(ring, foe) ? taut : slack) - 1
}

/** All the rings at once. */
const ringsBy = (tall: (ring: number) => number) =>
  Object.fromEntries(RINGS.map((i) => [`ring${i}`, { tall: tall(i) }]))

/** A wave that runs along its tail, and is larger at the end. */
const wave = (phase: number, size: number, behind = 0.85) => ({
  ...Object.fromEntries(
    RINGS.map((i) => [
      `seam${i}`,
      { turn: Math.sin(phase - i * behind) * size * (0.5 + i * 0.3) },
    ]),
  ),
  toe: { turn: Math.sin(phase - 4.4 * behind) * size * 2 },
})

/** The same, and each of its seams hangs down a little more. */
const droops = (waves: ReturnType<typeof wave>, by: number) =>
  Object.fromEntries(
    Object.entries(waves).map(([name, { turn }]) => [
      name,
      { turn: turn + by },
    ]),
  )

/**
 * It swims, as an eel does. Now and then it sniffs where the wind comes from, and now and
 * then all air goes out of it, and it shakes itself full again.
 */
const swims: Stirs = ({ time, ahead, down }) => {
  const beat = time * 0.085
  const since = time % 340
  const sniffs = smoothFrom(0, 14, since) * (1 - smoothFrom(50, 64, since))
  const sniff = Math.max(0, Math.sin(since * 0.5)) * sniffs
  const sags = smoothFrom(170, 200, since) * (1 - smoothFrom(216, 224, since))
  const shakes = hump(since - 230, 9) * Math.sin(since * 1.1)
  // It practises: one cheek full goes down all of its neck.
  const puffs = hump(since - 112, 9)
  const swallows = (ring: number) => hump(since - 124 - ring * 6, 5)
  const waves = wave(beat, 0.19 + Math.min(0.08, Math.abs(ahead) * 0.03))
  return {
    ...droops(waves, -0.08 * sags),
    ...ringsBy(
      (i) =>
        Math.sin(beat * 1.02 - i * 0.85 + 0.6) * 0.07 +
        sniff * 0.1 * (i === 0 ? 1 : 0.3) -
        sags * 0.36 +
        swallows(i) * 0.3 +
        hump(since - 222 - i * 3, 5) * 0.24,
    ),
    body: {
      y: Math.sin(beat + 0.9) * 3 + sags * 7 + sniffs * 9,
      turn: Math.sin(beat + 0.4) * 0.05 + ahead * 0.02 + down * 0.02,
    },
    cuff: {
      turn: -0.22 * sniffs + 0.26 * sags + shakes * 0.16,
      tall: Math.sin(beat + 0.9) * 0.025 - sags * 0.16 + sniff * 0.05,
    },
    hoop: { wide: sniff * 0.35, tall: sniff * 0.05 - sags * 0.06 },
    cheek: {
      wide: -sags * 0.25 + sniff * 0.15 + puffs * 0.7,
      tall: sniff * 0.2 + puffs * 0.7,
    },
    browNear: { y: -sniffs * 6 + sags * 4 },
    browFar: { y: -sniffs * 9 + sags * 4 },
  }
}

const gathers: Stirs = ({ foe }) => {
  const { moodSteps } = foe
  const held = clamp01((moodSteps - SOCK_FULL) / (SOCK_WINDUP - SOCK_FULL))
  const gulping = 1 - smoothFrom(SOCK_FULL - 4, SOCK_FULL + 2, moodSteps)
  const gulp =
    Math.max(
      0,
      Math.sin(((moodSteps - SOCK_STARTS) / GULP_EVERY) * Math.PI * 2),
    ) *
    gulping *
    smoothFrom(SOCK_STARTS, SOCK_STARTS + 4, moodSteps)
  const shiver =
    Math.sin(moodSteps * 1.5) * (0.012 + held * 0.03) * (1 - gulping)
  // Noticing somebody goes through it like a shock, and the threads at its end stand up.
  const shock = Math.max(0, 1 - moodSteps / (SOCK_STARTS + 4))
  const last = smoothFrom(
    SOCK_WINDUP - SOCK_LAST_SIGN,
    SOCK_WINDUP - 4,
    moodSteps,
  )
  return {
    ...ringsBy(
      (i) =>
        filled(i, foe) +
        lump(i, moodSteps) * 0.24 +
        shiver * (i % 2 ? -0.8 : 0.8) +
        shock * Math.sin(moodSteps * 1.3 - i * 1.5) * 0.22,
    ),
    cuff: { tall: gulp * 0.12 + shiver, turn: -gulp * 0.08 },
    hoop: { wide: gulp * 0.4 - last * 0.1, tall: gulp * 0.1 },
    cheek: { wide: gulp * 0.4 + shiver * 3, tall: gulp * 0.4 - shiver * 3 },
    seam2: { turn: shiver },
    toe: { turn: shiver * 6, wide: shock * 0.45, tall: shock * 0.35 },
  }
}

/** What is in it goes forward in waves. */
const blows: Stirs = ({ foe }) => {
  const { moodSteps } = foe
  const end = smoothFrom(GALE_STEPS - 20, GALE_STEPS, moodSteps)
  const lasts = (1 - end) * smoothFrom(2, 12, moodSteps)
  const beat = moodSteps * 0.5
  return {
    ...wave(-beat * 0.8, 0.05 * lasts, -0.9),
    ...ringsBy(
      (i) => filled(i, foe) + Math.sin(beat + i * 1.25) * 0.09 * lasts,
    ),
    body: { x: Math.sin(beat * 2.3) * 1.5 * lasts },
    cuff: { tall: Math.sin(beat + 5.6) * 0.05 * lasts },
    hoop: {
      tall: Math.sin(beat * 1.7) * 0.05 * lasts,
      wide: Math.sin(beat * 1.7 + 1) * 0.12 * lasts,
    },
    cheek: { wide: Math.sin(beat + 6.2) * 0.25 * lasts },
  }
}

/** Which way its mouth points while the air throws it about: 0 is ahead. */
export const whirl = (moodSteps: number) =>
  -Math.sin(moodSteps * 0.27) * 1.9 * (1 - moodSteps / 48)

const pants: Stirs = ({ foe: { moodSteps, attack }, time }) => {
  const isOff = attack === EMPTIED && moodSteps < 48
  if (isOff) {
    const fast = moodSteps * 1.3
    const left = 1 - moodSteps / 48
    return {
      ...wave(fast, 0.3, 1.1),
      // It is thrown about by its own mouth, head over heels and back.
      body: {
        turn: whirl(moodSteps),
        y: -20 * Math.sin(Math.PI * left),
      },
      hoop: { tall: Math.sin(fast * 1.5) * 0.16 },
    }
  }
  const breath = Math.sin(moodSteps * 0.2)
  const hangs = Math.sin(time * 0.07)
  return {
    ...wave(time * 0.07, 0.06, 0.6),
    ...ringsBy((i) => Math.sin(moodSteps * 0.2 - i * 0.7) * 0.06),
    body: { turn: hangs * 0.04, y: breath * 2 },
    cuff: { tall: breath * 0.06, turn: breath * 0.04 },
    hoop: { tall: breath * 0.07, wide: breath * 0.08 },
    tongue: { tall: breath * 0.1 },
    cheek: { wide: breath * 0.15, tall: breath * 0.15 },
  }
}

const sleeps: Stirs = ({ time }) => {
  const breath = Math.sin(time * 0.05)
  return {
    ...wave(time * 0.03, 0.05),
    ...ringsBy((i) => Math.sin(time * 0.05 - i * 0.5) * 0.08),
    cheek: { wide: breath * 0.2, tall: breath * 0.2 },
  }
}

const STIRS = { idle: swims, windup: gathers, strike: blows, rest: pants }

/** Its mouth is pushed in, and the dent runs all the way down to its end. */
const isHurt = (foe: Foe): ReturnType<Stirs> => {
  const hurt = feel(foe)
  const back = recoil(foe, hurt)
  const calm = foe.mood === "windup" || foe.mood === "strike" ? 0.3 : 1
  const dent = hurt.hard * calm
  return {
    ...ringsBy((i) => {
      const at = hurt.since - 2 - i * 3
      return (hump(at - 4, 3) * 0.26 - hump(at, 2.6) * 0.34) * dent
    }),
    body: { x: -back * 9, turn: -back * 0.1 },
    cuff: { wide: -back * 0.26, tall: back * 0.16 },
    hoop: { wide: back * 0.3, tall: -back * 0.1 },
    cheek: { wide: back * 0.5, tall: back * 0.3 },
    browNear: { y: -back * 9 },
    browFar: { y: -back * 12 },
  }
}

/** What a Sockdolager does all the time. */
export const stirSock: Stirs = (moment) => {
  const { isAsleep, mood } = moment.foe
  return onTop((isAsleep ? sleeps : STIRS[mood])(moment), isHurt(moment.foe))
}
