import type { Foe } from "@/src/sim/foes/foe"
import {
  GETS_UP,
  IS_FULL,
  LANDS,
  LISTENS_AT,
  SHUTS_EARS_AT,
  STARTS,
} from "@/src/sim/foes/eavesdropper"
import { clamp01, mix, smoothFrom } from "../between"
import { type Ease, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * All of an Eavesdropper that moves by itself: how it listens, laughs to itself, pulls
 * itself up its rope, aims its horn, and hangs there without any breath.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** In three gulps of air, each of which one sees. */
export const gulps: Ease = (part) =>
  easeOut(part) * 0.3 + part * 0.7 - Math.sin(part * Math.PI * 6) * 0.05

/** It turns round its rope in so many steps, and is as narrow as this at first. */
const TURNS = 11
const NARROW = 0.3
/** A figure makes itself narrow in the first two steps by itself. */
const NARROWED = [0.5, 0.85]

type Turned = { facing: number; since: number }
const turned = new WeakMap<Foe, Turned>()
const wideOf = (foe: Foe) => {
  const last = turned.get(foe) ?? { facing: foe.facing, since: TURNS }
  const isSame = last.facing === foe.facing
  const since = isSame ? last.since + 1 : 0
  turned.set(foe, { facing: foe.facing, since })
  const wide = mix(NARROW, 1, easeOut(clamp01((since + 1) / TURNS)))
  return wide / (NARROWED[since] ?? 1) - 1
}

/** So long it feels a blow. */
const STINGS = 16
type Felt = { health: number; left: number }
const felt = new WeakMap<Foe, Felt>()
const feels = (foe: Foe) => {
  const last = felt.get(foe) ?? { health: foe.health, left: 0 }
  const left = foe.health < last.health ? STINGS : Math.max(0, last.left - 1)
  felt.set(foe, { health: foe.health, left })
  // It goes on with an attack that it has begun, and one sees nothing else.
  return foe.mood === "windup" || foe.mood === "strike" ? 0 : left / STINGS
}
/** A blow has just wiped the smile off its face. */
export const isStung = (foe: Foe) => (felt.get(foe)?.left ?? 0) > 0

/** From 0 up to 1, and down again. */
const during = (at: number, from: number, to: number, fades = 14) =>
  smoothFrom(from, from + fades, at) * (1 - smoothFrom(to - fades, to, at))

const sleeps: Stirs = ({ time }) => {
  const breath = Math.sin(time * 0.05)
  return {
    hang: { turn: Math.sin(time * 0.02) * 0.05 },
    trunk: { wide: breath * 0.05, tall: breath * 0.04 },
    nearEar: { turn: breath * 0.05 },
    farEar: { turn: -breath * 0.05 },
    horn: { turn: breath * 0.08 },
  }
}

/** What goes on in it in so many steps, before it all begins again. */
const ROUND = 460

const stands: Stirs = ({ foe: { moodSteps }, time, down }) => {
  const sway = Math.sin(time * 0.045)
  const lag = Math.sin(time * 0.045 - 0.9)
  const at = moodSteps % ROUND
  // It hangs far out to one side, with its horn ahead, so as not to miss a word.
  const leans = during(at, 70, 200, 24)
  // That was a good one. It laughs behind its wing, and all of it shakes.
  const laughs = during(at, 290, 390)
  const shake = Math.sin(moodSteps * 0.62) * laughs
  /** One ear and then the other turns to something, as if by itself. */
  const pricks = (off: number) =>
    Math.max(0, Math.sin(time * 0.06 + off)) ** 5 * (1 - laughs)
  // Hand over hand: each pull is a jerk, and its feet help.
  const climbs = clamp01(-down / 2)
  const slides = clamp01(down / 3)
  const pull = Math.sin(time * 0.34)
  return {
    hang: {
      turn: sway * 0.06 - leans * 0.3 + pull * climbs * 0.07,
      y: lag * 2 + shake * 2 - pull * climbs * 5,
    },
    grip: { tall: climbs * pull * 0.12, turn: -climbs * pull * 0.1 },
    trunk: {
      tall: sway * 0.025 - pull * climbs * 0.1 + slides * 0.08 + shake * 0.05,
      wide: -sway * 0.02 + pull * climbs * 0.08 - slides * 0.06 - shake * 0.03,
    },
    head: {
      turn: -lag * 0.05 + leans * 0.16 + laughs * 0.16 + shake * 0.05,
      y: shake * 3 + laughs * 5,
      x: leans * 6,
    },
    nearEar: {
      turn: lag * 0.07 + pricks(0) * 0.42 - laughs * 0.5 + slides * 0.5,
      wide: -pricks(0) * 0.35,
    },
    farEar: {
      turn: -lag * 0.07 - pricks(2.6) * 0.42 + laughs * 0.5 - slides * 0.5,
      wide: -pricks(2.6) * 0.35 + leans * 0.18,
    },
    farWing: { turn: -laughs * 1.5 - slides * 0.5, y: -laughs * 8 },
    nearWing: { turn: slides * 0.5 + shake * 0.1 },
    horn: {
      turn: lag * 0.1 + leans * 0.34 + laughs * 1.1,
      y: laughs * 22,
    },
    feet: { turn: pull * climbs * 0.5 },
  }
}

/** How far down its horn points, as the shout will go. */
const aimOf = ({ aimX, aimY, facing }: Foe) =>
  Math.atan2(aimY, Math.max(0.001, aimX * facing))
/** Its head goes a part of the way, and its horn all of it. */
const NODS = 0.4
const aims = (foe: Foe, part: number, lifts: number) => {
  const way = aimOf(foe) * part
  // For whoever is right below it, it lifts itself and bends over its horn.
  const steep = Math.sin(way) ** 2
  return {
    head: { turn: way * NODS, x: -steep * 20, y: -steep * lifts },
    horn: { turn: way * (1 - NODS) },
  }
}

/** It hardly holds all that, and less so from step to step. */
const strains: Stirs = ({ foe }) => {
  const { moodSteps } = foe
  const grown = clamp01((moodSteps - STARTS) / (IS_FULL - STARTS))
  const held = clamp01((moodSteps - IS_FULL) / (SHUTS_EARS_AT - IS_FULL))
  const tremble = Math.sin(moodSteps * 1.55) * held
  const wave = Math.sin(moodSteps * 0.43) * grown
  const { head, horn } = aims(foe, smoothFrom(STARTS, 34, moodSteps), 10)
  // They come down with a clap, and it presses them on.
  const since = moodSteps - SHUTS_EARS_AT - 4
  const clap = since < 0 ? 0 : Math.cos(since * 0.9) * Math.exp(-since * 0.3)
  return {
    flaps: { wide: clap * 0.16, tall: -clap * 0.08 },
    trunk: { wide: tremble * 0.025, tall: -tremble * 0.02 },
    head: { ...head, x: head.x + tremble * 0.9 },
    cheeks: { wide: tremble * 0.08, tall: -tremble * 0.08 },
    horn: { turn: horn.turn + tremble * 0.018 },
    // They stay as they are, however it bends its head.
    nearEar: { turn: wave * 0.05 + tremble * 0.02 - head.turn },
    farEar: { turn: -wave * 0.05 - tremble * 0.02 - head.turn },
    hornLight: { wide: wave * 0.1, tall: wave * 0.1 },
    feet: { turn: wave * 0.35 },
  }
}

const shouts: Stirs = ({ foe }) => {
  const { moodSteps } = foe
  const shake = Math.sin(moodSteps * 2.1) * (1 - clamp01(moodSteps / 16))
  const { head, horn } = aims(foe, 1, 62)
  return {
    head,
    horn: { turn: horn.turn + shake * 0.04 },
    bell: { tall: shake * 0.1 },
    nearEar: { turn: shake * 0.14 - head.turn },
    farEar: { turn: shake * 0.14 - head.turn },
    bonnet: { y: -6 * (1 - clamp01(moodSteps / 12)) },
  }
}

/** Out of breath: great heaves, and everything that hangs on it comes after them. */
const pants: Stirs = ({ foe }) => {
  const { moodSteps, x, homeX, facing } = foe
  const { head, horn } = aims(foe, 1 - smoothFrom(0, 9, moodSteps), 62)
  // Who has bent over its horn lifts that again before it lets its head hang.
  const steep = Math.sin(aimOf(foe)) ** 2
  const lifts = steep * 30 * during(moodSteps, 0, 24, 5)
  const isSpent = 1 - smoothFrom(LISTENS_AT - 8, LISTENS_AT + 8, moodSteps)
  const breath = Math.sin(moodSteps * 0.36) * isSpent
  const late = Math.sin(moodSteps * 0.36 - 1) * isSpent
  const swing = ((x - homeX) * facing) / 60
  const listens = 1 - isSpent
  const twitch = Math.max(0, Math.sin(moodSteps * 0.24)) ** 3 * listens
  return {
    hang: { turn: -swing * 0.22 },
    trunk: { wide: breath * 0.13, tall: breath * 0.05 },
    head: {
      x: head.x,
      y: head.y - lifts - breath * 4,
      turn: head.turn + late * 0.06 + swing * 0.14,
    },
    nearEar: { turn: late * 0.1 + twitch * 0.2 - head.turn },
    farEar: {
      turn: -late * 0.1 - twitch * 0.3 - head.turn,
      wide: -twitch * 0.2,
    },
    tongue: { tall: late * 0.2 },
    horn: { turn: horn.turn * (1 - smoothFrom(0, 4, moodSteps)) + late * 0.08 },
    nearWing: { turn: breath * 0.08 },
    farWing: { turn: -breath * 0.08 },
  }
}

/** Its own words still go round in its head. */
const rings: Stirs = ({ foe: { moodSteps } }): Pose => {
  if (moodSteps < LANDS) {
    const flail = Math.sin(moodSteps * 1.3)
    return {
      grip: { turn: flail * 0.3 },
      nearWing: { turn: flail * 0.35 },
      farWing: { turn: -flail * 0.35 },
      feet: { turn: flail * 0.5 },
    }
  }
  const since = moodSteps - LANDS
  const bounce = Math.cos(since * 0.5) * Math.exp(-since * 0.12)
  const reels = smoothFrom(0, 12, since) * (1 - smoothFrom(74, 84, since))
  const shakes =
    Math.sin(moodSteps * 1.1) *
    during(since, GETS_UP - LANDS - 4, GETS_UP - LANDS + 18, 6)
  return {
    trunk: { tall: -bounce * 0.14, wide: bounce * 0.12 },
    head: {
      turn: Math.sin(since * 0.11) * 0.2 * reels + shakes * 0.2,
      x: Math.cos(since * 0.11) * 8 * reels,
      y: bounce * 8,
    },
    nearEar: { turn: Math.sin(since * 0.11 - 1) * 0.1 * reels + shakes * 0.35 },
    farEar: { turn: Math.sin(since * 0.11 - 1) * 0.1 * reels + shakes * 0.35 },
    tongue: { tall: Math.sin(since * 0.2) * 0.14 },
  }
}

const stirsIn = ({ mood, attack, isAsleep }: Foe): Stirs => {
  if (isAsleep) return sleeps
  if (mood === "rest") return attack === "startled" ? rings : pants
  return { idle: stands, windup: strains, strike: shouts }[mood]
}

const added = (
  place: Pose[string] | undefined,
  more: Readonly<Record<string, number>>,
): Pose[string] => {
  const sum: Record<string, number> = { ...place }
  for (const [name, by] of Object.entries(more)) {
    sum[name] = (sum[name] ?? 0) + by
  }
  return sum
}

export const eavesdropperStirs: Stirs = (moment) => {
  const { foe } = moment
  const pose = stirsIn(foe)(moment)
  const sting = feels(foe) ** 2
  return {
    ...pose,
    all: { wide: wideOf(foe) },
    // It is flung back on its rope, with all that it has: its ears lie down flat.
    hang: added(pose.hang, { turn: sting * 0.34, y: -sting * 6 }),
    trunk: added(pose.trunk, { wide: -sting * 0.14, tall: sting * 0.14 }),
    head: added(pose.head, { turn: -sting * 0.5, x: -sting * 8 }),
    nearEar: added(pose.nearEar, { turn: -sting * 0.9 }),
    farEar: added(pose.farEar, { turn: sting * 0.9 }),
    nearWing: added(pose.nearWing, { turn: sting * 1.2 }),
    farWing: added(pose.farWing, { turn: -sting * 1.2 }),
    horn: added(pose.horn, { turn: -sting * 0.7 }),
    feet: added(pose.feet, { turn: -sting * 0.8 }),
  }
}
