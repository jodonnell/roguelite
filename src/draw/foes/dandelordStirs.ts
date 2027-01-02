import { clamp } from "@/src/sim/between"
import {
  BLOWN_STEPS,
  BREATH,
  SEEDS,
  SHED_STEPS,
  SMEARS,
} from "@/src/sim/foes/dandelord"
import type { Foe } from "@/src/sim/foes/foe"
import { easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { feel, recoil } from "./flinch"

/*
 * All of a Dandelord that moves by itself: above all its hair, which folds like an
 * umbrella, opens like a rose window, flies off, and grows again tuft by tuft.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

const APART = (Math.PI * 2) / SEEDS
const UP = -Math.PI / 2
/** The tufts, each with the way that it points at rest: the middle one is straight up. */
const TUFTS = Array.from({ length: SEEDS }, (_, i) => ({
  name: `tuft${i}`,
  /** How far from the top, from -3 to 3. */
  side: i - (SEEDS - 1) / 2,
}))
const TURNS = 13
/** It is never flat, however it is turned. */
const THIN = 0.42
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]
/** How far its face has gone round its head when it looks the other way. */
const ROUND = 30

/** What its hair is like: how wide open from 0 to 1, how long, how wide each tuft is. */
type Hair = Readonly<{
  open: number
  long: number
  wide: number
  /** How far it has turned to point at the hero. */
  aims: number
}>
const SMOOTH: Hair = { open: 1, long: 1, wide: 1, aims: 0 }
/** As a cat that has seen a cucumber: every tuft stands by itself. */
const START: Hair = { ...SMOOTH, long: 1.13, wide: 0.64 }
const FOLDED: Hair = { ...SMOOTH, open: 0.13, long: 1.24, wide: 0.62 }
const FULL: Hair = { open: 1, long: 1.54, wide: 1.52, aims: 1 }
/** So much more it takes in while it holds its breath. */
const SWELLS = 0.16
const DRAWN_IN: Hair = { ...FULL, long: 1.32, wide: 1.28 }

const mixHair = (from: Hair, to: Hair, part: number): Hair => {
  const at = (name: keyof Hair) => from[name] + (to[name] - from[name]) * part
  return {
    open: at("open"),
    long: at("long"),
    wide: at("wide"),
    aims: at("aims"),
  }
}
const partOf = (at: number, from: number, to: number) =>
  clamp((at - from) / (to - from), 0, 1)

/** What its hair does in a wind-up. */
const breathing = (at: number): Hair => {
  const { folds, opens, holds, shuts } = BREATH
  if (at < folds) return mixHair(SMOOTH, START, easeOut(partOf(at, 0, 5)))
  if (at < opens)
    return mixHair(START, FOLDED, easeOut(partOf(at, folds, opens - 6)))
  if (at < shuts) {
    const open = overshoot(partOf(at, opens, holds + 3))
    const full = mixHair(FOLDED, FULL, open)
    // It takes in a little more, and a little more.
    return { ...full, long: full.long + SWELLS * partOf(at, holds, shuts) }
  }
  return mixHair(
    { ...FULL, long: FULL.long + SWELLS },
    DRAWN_IN,
    easeOut(partOf(at, shuts, shuts + 7)),
  )
}

/** How much of each tuft has grown again, from 0 to 1. */
const grownOf = ({ mood, moodSteps, attack }: Foe, i: number): number => {
  if (mood !== "rest") return attack === "blown" ? 0 : 1
  const ends = attack === "blown" ? BLOWN_STEPS : SHED_STEPS
  // They pop up one after the other, from the middle to both sides.
  const from = ends - 40 + ((i * 3) % SEEDS) * 4.5
  return (
    overshoot(partOf(moodSteps, from, from + 9)) * (moodSteps > from ? 1 : 0)
  )
}

/** So far its hair turns for one tuft to point at the hero: half a tuft at most. */
const aimOf = ({ aimX, aimY, facing }: Foe): number => {
  const way = Math.atan2(aimY, aimX * facing) - UP
  return way - Math.round(way / APART) * APART
}

/** What was seen of each last. */
type Seen = { facing: number; since: number }
const seen = new WeakMap<Foe, Seen>()
const sinceTurnOf = (foe: Foe): number => {
  const last = seen.get(foe) ?? { facing: foe.facing, since: TURNS }
  const since = last.facing === foe.facing ? last.since + 1 : 0
  seen.set(foe, { facing: foe.facing, since })
  return since
}

const merge = (...poses: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [part, place] of Object.entries(pose)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place))
        own[name] = (own[name] ?? 0) + value
    }
  }
  return sum
}

/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 3 * Math.sin((Math.PI * (at - from)) / (to - from)))

/** Each of its tufts. */
const combed = (foe: Foe, hair: Hair, ruffle: (i: number) => number): Pose => {
  const turn = hair.aims ? aimOf(foe) * hair.aims : 0
  const tufts = TUFTS.map(({ name, side }, i) => {
    const grown = grownOf(foe, i)
    const way = UP + side * APART * hair.open + turn + ruffle(i)
    return [
      name,
      { turn: way, wide: hair.long * grown - 1, tall: hair.wide * grown - 1 },
    ] as const
  })
  return Object.fromEntries(tufts)
}

/** All of it goes off at once: each tuft is torn long, and is gone with its seed. */
const flying = (foe: Foe): Pose => {
  const part = clamp((foe.moodSteps + 1) / SMEARS, 0, 1)
  const isGone = foe.moodSteps >= SMEARS
  const turn = aimOf(foe)
  return Object.fromEntries(
    TUFTS.map(({ name, side }) => {
      const way = UP + side * APART + turn
      return [
        name,
        isGone
          ? { wide: -1, tall: -1 }
          : {
              turn: way,
              x: Math.cos(way) * 30 * part,
              y: Math.sin(way) * 30 * part,
              wide: 0.22,
              tall: 0.1 - 0.75 * easeIn(part),
            },
      ]
    }),
  )
}

/** It hangs from its hair, and pushes itself along with that as a jellyfish does. */
const floats = (time: number, { moodSteps, attack }: Foe): Pose => {
  const swing = Math.sin(time * 0.055)
  const late = Math.sin(time * 0.055 - 0.9)
  const last = Math.sin(time * 0.055 - 1.8)
  const isPreening = attack === "preen"
  const at = time % 520
  // It twirls its moustache, pulls its bow straight, and finds a hair out of place.
  const twirls = isPreening ? 1 : during(at, 60, 150)
  const fusses = isPreening ? 0 : during(at, 240, 320)
  const strokes = Math.sin(time * 0.17)
  const push = Math.sin(moodSteps / 17 + 0.8)
  return {
    all: { turn: swing * 0.07 },
    hair: { turn: -swing * 0.05, y: push * 2, wide: push * 0.04 },
    head: { turn: swing * 0.05, y: -push * 1.5 },
    chest: { turn: late * 0.08 },
    nearLeg: { turn: last * 0.16 - 0.06, tall: push * 0.05 },
    farLeg: { turn: late * 0.18 + 0.06, tall: push * 0.05 },
    nearShoe: { turn: last * 0.2 },
    farShoe: { turn: late * 0.2 },
    nearArm: { turn: late * 0.12 + fusses * -0.55 },
    nearHand: { turn: last * 0.2 + fusses * (-1.5 + strokes * 0.12) },
    farArm: { turn: late * -0.12 - twirls * (isPreening ? 0.2 : 1.25) },
    farHand: {
      turn: last * 0.18 - twirls * (isPreening ? 0 : 1.15 + strokes * 0.3),
    },
    moustacheFar: { turn: twirls * (-0.18 + strokes * 0.16) },
    moustacheNear: { turn: isPreening ? 0.14 - strokes * 0.1 : 0 },
    browFar: { y: -twirls * 4 - push },
    browNear: { y: fusses * 3 - push, turn: fusses * 0.2 },
    bow: { turn: fusses * strokes * 0.22 },
  }
}

/** It is full to the last, and trembles more and more, until it is quite still. */
const strains = ({ moodSteps }: Foe): Pose => {
  const { folds, opens, holds, shuts } = BREATH
  // What it breathes in goes up its hollow stalk.
  const gulp = partOf(moodSteps, folds, opens)
  const swells = Math.sin(gulp * Math.PI)
  const held = partOf(moodSteps, holds, shuts)
  const shiver = Math.sin(moodSteps * 2.2) * held
  return {
    hair: { x: shiver * 1.4 - held, y: -5 * held },
    // It rises on its toes, and its eyes bulge a little.
    // It rears back from who is to get all of it.
    head: { x: shiver * 1.1 - held, y: -5 * held, turn: -0.2 * held },
    skull: { wide: 0.06 * held, tall: 0.04 * held },
    nearEye: { wide: 0.08 * held, tall: 0.08 * held },
    farEye: { wide: 0.08 * held, tall: 0.08 * held },
    chest: { wide: swells * 0.55 },
    cheekNear: { wide: shiver * 0.05, tall: shiver * 0.05 },
    cheekFar: { wide: -shiver * 0.05, tall: -shiver * 0.05 },
    nearLeg: { turn: shiver * 0.04 },
    farLeg: { turn: -shiver * 0.04 },
    nearHand: { turn: shiver * 0.07 },
    farHand: { turn: -shiver * 0.07 },
  }
}

/** It pants, and feels about on its head for what isn't there. */
const droops = ({ moodSteps, attack }: Foe): Pose => {
  const isBlown = attack === "blown"
  const ends = isBlown ? BLOWN_STEPS : SHED_STEPS
  const pants = Math.sin(moodSteps * 0.24)
  const pats = isBlown && moodSteps < 28 ? Math.sin(moodSteps * 0.7) : 0
  // It looks here and there, and sobs.
  const peers = isBlown ? during(moodSteps, 32, 58) : 0
  const looks = peers * Math.sin(moodSteps * 0.22)
  const sobs = isBlown
    ? during(moodSteps, 62, 84) * Math.abs(Math.sin(moodSteps * 0.4))
    : 0
  // Each tuft that pops up gives its head a push.
  const since = moodSteps - (ends - 40)
  const pops =
    since > 0 && since < 36 ? Math.sin((since / 4.5) * Math.PI * 2) : 0
  return {
    head: {
      x: pats * 1.6 + looks * 4,
      y: pants * 1.6 + pops * 1.2 - sobs * 4,
      turn: pops * 0.03 + looks * 0.1,
    },
    face: { x: looks * 7 },
    monocle: { turn: Math.sin(moodSteps * 0.2) * 0.3 },
    hair: { y: pants * 1.6 },
    chest: { wide: pants * 0.09 },
    mouth: { tall: pants * 0.25 },
    moustacheNear: { turn: pants * 0.07 },
    moustacheFar: { turn: -pants * 0.07 },
    nearArm: { turn: pats * 0.12 },
    farArm: { turn: pats * 0.12 },
    nearHand: { turn: pats * 0.2 + pants * 0.05 },
    farHand: { turn: pats * 0.2 - pants * 0.05 },
    nearLeg: { turn: Math.sin(moodSteps * 0.09) * 0.12 },
    farLeg: { turn: Math.sin(moodSteps * 0.09 - 0.8) * 0.12 },
  }
}

/** Its eyes and its face go round its head first, and its body comes after. */
const turns = (since: number): Pose => {
  const part = easeOut(clamp(since / TURNS, 0, 1))
  const body = clamp((since - 2) / TURNS, 0, 1)
  const flat = -Math.cos(Math.PI * body)
  const thin = Math.abs(flat) < THIN ? THIN * (flat < 0 ? -1 : 1) : flat
  const aside = -(1 - part) * ROUND
  return {
    all: { wide: 1 / (NARROWED[since] ?? 1) - 1 },
    face: { x: aside },
    hair: { turn: (1 - part) * APART },
    chest: { wide: thin - 1 },
    bow: { x: aside * 0.5 },
    ruff: { x: aside * 0.2 },
  }
}

const acting = (foe: Foe, time: number): Pose => {
  if (foe.attack === "blown" && foe.mood !== "rest") return {}
  switch (foe.mood) {
    case "idle":
      return floats(time, foe)
    case "windup":
      return strains(foe)
    case "strike":
      return {}
    case "rest":
      return droops(foe)
  }
}

const hairOf = (foe: Foe, time: number): Pose => {
  const isBlown = foe.attack === "blown"
  if (foe.mood === "strike" && !isBlown) return flying(foe)
  const isWinding = foe.mood === "windup" && !isBlown
  const hair = isWinding ? breathing(foe.moodSteps) : SMOOTH
  // A breeze goes round in it, and it opens as it sinks.
  const push = Math.sin(foe.moodSteps / 17 + 0.8)
  const idles = foe.mood === "idle"
  const proud = idles && foe.attack === "preen" ? 0.05 : 0
  const pushed: Hair = idles
    ? {
        ...hair,
        open: 1 - 0.07 * (1 - push),
        long: 0.97 + push * 0.04 + proud,
        wide: 1 + proud,
      }
    : hair
  const calm = isWinding ? 0.3 : 1
  return combed(
    foe,
    pushed,
    (i) => Math.sin(time * 0.055 + i * 1.3) * 0.055 * calm,
  )
}

/** It is nearly nothing but a stalk: its head is knocked back, and its legs fly up. */
const isHurt = (foe: Foe): Pose => {
  const back = recoil(foe, feel(foe))
  return {
    head: { x: -back * 9, turn: -back * 0.34 },
    hair: { x: -back * 9 },
    face: { x: -back * 5 },
    browNear: { y: -back * 6 },
    browFar: { y: -back * 6 },
    moustacheNear: { turn: back * 0.6 },
    moustacheFar: { turn: -back * 0.6 },
    chest: { turn: back * 0.25 },
    nearLeg: { turn: -back * 0.7 },
    farLeg: { turn: -back * 0.45 },
    nearArm: { turn: back * 0.5 },
    farArm: { turn: -back * 0.5 },
  }
}

export const stirDandelord: Stirs = ({ foe, time }) =>
  merge(
    turns(sinceTurnOf(foe)),
    hairOf(foe, time),
    acting(foe, time),
    isHurt(foe),
  )
