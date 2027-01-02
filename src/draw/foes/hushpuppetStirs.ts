import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { FALLS_FOR, PICKED_UP, WINDUP } from "@/src/sim/foes/hushpuppet"
import type { FoeGlass } from "./figure"
import { isReeling } from "./reeling"

/*
 * All of a Hushpuppet that moves by itself: how it drags itself along, turns round, and
 * passes the time until somebody makes a noise.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** So long is its sleeve, from its hem to its hand. */
export const ARM = 78
/** Its sleeve is pulled out by so much, and its hand goes along. */
export const stretch = (by: number) => ({
  sleeve: { tall: by },
  wrist: { y: -ARM * by },
})

/** For so many steps it turns round: its hand first, and its hem last. */
const TURNS = 16
/** A glove is never quite flat. */
const THIN = 0.34
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]
/** It is so far between two of its steps. */
const STRIDE = 110

const seen = new WeakMap<Foe, { facing: number; since: number }>()
const sinceTurn = (foe: Foe): number => {
  const last = seen.get(foe) ?? { facing: foe.facing, since: TURNS }
  const since = last.facing === foe.facing ? last.since + 1 : 0
  seen.set(foe, { facing: foe.facing, since })
  return since
}

const swing = (part: number) => part * part * (3 - 2 * part)
/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 3 * Math.sin((Math.PI * (at - from)) / (to - from)))

/** How wide something is that turns from one side to the other, in these steps. */
const turned = (since: number, from: number, to: number, thin = THIN) => {
  const way = -Math.cos(
    Math.PI * swing(clamp((since - from) / (to - from), 0, 1)),
  )
  return Math.abs(way) < thin ? thin * (way < 0 ? -1 : 1) : way
}

const turns = (since: number): Pose => {
  if (since >= TURNS) return {}
  const way = Math.sin((Math.PI * since) / TURNS)
  return {
    all: { wide: 1 / (NARROWED[since] ?? 1) - 1 },
    wrist: { wide: turned(since, 0, 10) - 1, y: -way * 9 },
    sleeve: { wide: turned(since, 3, 13, 0.5) - 1 },
    hem: { wide: turned(since, 5, 16, 0.6) - 1 },
  }
}

const merge = (...poses: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [part, place] of Object.entries(pose)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place)) {
        own[name] = (own[name] ?? 0) + value
      }
    }
  }
  return sum
}

/** It pulls itself together and lets itself go, like a caterpillar on its one hem. */
const goes = (walked: number, ahead: number): Pose => {
  const speed = clamp(Math.abs(ahead) * 0.45, 0, 1)
  if (speed === 0) return {}
  const phase = (walked / STRIDE) * Math.PI * 2
  const pull = Math.sin(phase)
  const late = Math.sin(phase - 0.8)
  const last = Math.sin(phase - 1.6)
  return merge(stretch(pull * 0.22 * speed), {
    hem: {
      x: -pull * 7 * speed,
      wide: -late * 0.09 * speed,
      tall: late * 0.12 * speed,
    },
    arm: { turn: (0.04 + pull * 0.08) * speed },
    wrist: { turn: -late * 0.1 * speed },
    hand: { wide: -pull * 0.03 * speed },
    face: { y: late * 3 * speed, turn: last * 0.03 * speed },
    finger: { x: -7 * speed, turn: -last * 0.08 * speed },
    thumb: { turn: last * 0.22 * speed },
  })
}

/** What it does while it waits: drums, says "shh" to nobody, and listens. */
const waits = (time: number): Pose => {
  const at = time % 620
  const drums = during(at, 30, 125)
  const looks = during(at, 120, 210)
  const hushes = during(at, 215, 310)
  const taps = during(at, 310, 390)
  const listens = during(at, 390, 500)
  const sighs = during(at, 505, 612)
  // It looks one way, and then the other, and its sleeve comes after.
  const way = looks * Math.sin((at - 120) * 0.14)
  const wayLate = looks * Math.sin((at - 120) * 0.14 - 1)
  // Its hem goes up and down, as a foot does that has waited for too long.
  const beat = taps * Math.abs(Math.sin(time * 0.16))
  // All of it goes up with its breath, and then sinks into its sleeve.
  const heaves = sighs * Math.sin((at - 505) * 0.06)
  const tap = (after: number) =>
    drums * Math.max(0, Math.sin(time * 0.21 - after))
  const breath = Math.sin(time * 0.05)
  const late = Math.sin(time * 0.05 - 0.9)
  return merge(
    stretch(
      breath * 0.03 +
        listens * 0.02 -
        hushes * 0.1 +
        heaves * 0.12 +
        beat * 0.06,
    ),
    {
      hem: {
        tall: beat * 0.16 - heaves * 0.05,
        wide: -beat * 0.04 - heaves * 0.05,
      },
      arm: {
        turn: late * 0.018 + hushes * 0.04 - listens * 0.02 + wayLate * 0.05,
      },
      wrist: {
        turn:
          Math.sin(time * 0.05 - 1.2) * 0.02 +
          hushes * 0.05 -
          listens * 0.15 +
          way * 0.09 -
          heaves * 0.07,
      },
      face: {
        y: late * 1.6 + hushes * 2,
        x: listens * 4 + hushes * 5 + way * 9,
      },
      cheeks: {
        wide: Math.max(0, heaves) * 0.6,
        tall: Math.max(0, heaves) * 0.6,
      },
      browNear: {
        y: -listens * 8 + hushes * 3 - looks * 4,
        turn: hushes * 0.2,
      },
      browFar: {
        y: -listens * 11 + hushes * 3 - looks * 7,
        turn: -hushes * 0.2,
      },
      mouth: { wide: -hushes * 0.35, tall: hushes * 1.3 },
      knuckleLittle: { y: -tap(0) * 11 },
      knuckleRing: { y: -tap(0.9) * 12 },
      knuckleMiddle: { y: -tap(1.8) * 12 },
      finger: {
        x: hushes * 3 - listens * 11,
        y: hushes * 12,
        turn: late * 0.03 - listens * 0.12 + hushes * 0.18 - tap(2.7) * 0.03,
        wide: hushes * 0.13,
        tall: hushes * 0.13,
      },
      fingerMid: { turn: hushes * 0.75 - listens * 0.3 + breath * 0.03 },
      fingertip: {
        turn: -tap(2.7) * 0.6 - listens * 0.4 - beat * 0.5,
      },
      thumb: { turn: -listens * 0.45 + breath * 0.05 },
      thumbtip: { turn: listens * 0.3 },
    },
  )
}

/** It shakes its finger, as one does that was caught in a door. */
const smarts = ({ stunSteps }: Foe): Pose => {
  const shakes = Math.sin(stunSteps * 1.5) * Math.min(1, stunSteps / 10)
  return {
    wrist: { turn: -shakes * 0.05 },
    finger: { turn: shakes * 0.14 },
    fingerMid: { turn: shakes * 0.3 },
    fingertip: { turn: shakes * 0.45 },
    button: { turn: shakes * 0.3 },
  }
}

/** So much weight up there sways, and its breath wants out. */
const holds = ({ moodSteps }: Foe): Pose => {
  const held = clamp((moodSteps - WINDUP.holds) / 20, 0, 1)
  const fist =
    clamp((moodSteps - WINDUP.fist - 6) / 6, 0, 1) *
    (moodSteps < WINDUP.rises ? 1 : 0)
  const sway = Math.sin(moodSteps * 0.32) * held
  const strain = Math.sin(moodSteps * 1.9)
  return {
    arm: { turn: sway * 0.02, x: strain * fist * 1.2 },
    fingerMid: { turn: -sway * 0.03 },
    fingertip: { turn: -sway * 0.06 + strain * held * 0.025 },
    cheeks: { wide: strain * held * 0.03, tall: -strain * held * 0.03 },
    gleam: { wide: strain * held * 0.08, tall: strain * held * 0.08 },
    hand: { wide: strain * fist * 0.02 },
  }
}

/** Its finger whips after it, and leaves a smear. */
const falls = ({ moodSteps }: Foe): Pose => {
  const part = clamp((moodSteps + 1) / FALLS_FOR, 0, 1)
  const whips = Math.sin(Math.PI * part)
  return {
    smear: { turn: -1.75 * (1 - part ** 1.9) },
    finger: { turn: -whips * 0.15 },
    fingerMid: { turn: -whips * 0.35 },
    fingertip: { turn: -whips * 0.5 },
  }
}

/** So late after its finger has fallen down again, its hand hops from the thud. */
const thud = (at: number) =>
  at <= 0 || at > 10 ? 0 : Math.sin((Math.PI * at) / 10)

/**
 * It hops from its own blow, and pants. Twice it tries to lift its finger: the tip goes
 * first, the hand comes after, it trembles up there, and all of it flops down again.
 */
const lies = ({ moodSteps }: Foe): Pose => {
  if (moodSteps > PICKED_UP) return {}
  const pants = Math.sin(moodSteps * 0.3)
  const tries = during(moodSteps, 20, 42) + during(moodSteps, 50, 74) * 1.2
  const tips = during(moodSteps, 16, 41) + during(moodSteps, 46, 73) * 1.2
  const shivers = Math.sin(moodSteps * 1.9) * tries * 0.03
  const hops = thud(moodSteps - 2) + thud(moodSteps - 42) + thud(moodSteps - 74)
  const twitch = (after: number) =>
    Math.max(0, Math.sin(moodSteps * 0.3 - after)) * 0.14
  return {
    wrist: { turn: -tries * 0.1 - hops * 0.05 },
    hand: { wide: pants * 0.1 - hops * 0.06, tall: -pants * 0.05 + hops * 0.1 },
    face: { y: pants * 2.5 - tries * 3 },
    cheeks: { wide: Math.max(0, pants) * 0.3, tall: Math.max(0, pants) * 0.3 },
    mouth: { tall: pants * 0.3, wide: pants * 0.14 },
    finger: { turn: -tries * 0.14 + shivers },
    fingerMid: { turn: -tries * 0.3 + shivers - hops * 0.06 },
    fingertip: { turn: -tips * 0.55 + shivers * 2 - hops * 0.12 },
    knuckleMiddle: { turn: -twitch(0) },
    knuckleRing: { turn: -twitch(0.9) },
    knuckleLittle: { turn: -twitch(1.8) },
    thumb: { turn: pants * 0.12 + tries * 0.45 },
    thumbtip: { turn: -tries * 0.5 },
    sleeve: { wide: -pants * 0.08 + hops * 0.06 },
  }
}

export const stirHushpuppet: Stirs = ({ foe, time, walked, ahead }) => {
  const since = sinceTurn(foe)
  if (foe.isAsleep) return {}
  switch (foe.mood) {
    case "idle":
      if (isReeling(foe)) return smarts(foe)
      return merge(
        turns(since),
        goes(walked, ahead),
        ahead === 0 ? waits(time) : {},
      )
    case "windup":
      return merge(turns(since), holds(foe))
    case "strike":
      return falls(foe)
    case "rest":
      return lies(foe)
  }
}
