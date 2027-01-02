import { clamp } from "@/src/sim/between"
import { TRICK_OPENS } from "@/src/sim/champions/biter"
import { DAZED, HAIL, HAIL_STEPS, TRICK } from "@/src/sim/champions/champion"
import { OPENS } from "@/src/sim/foes/biter"
import type { Foe } from "@/src/sim/foes/foe"
import { mix, smoothFrom } from "../between"
import type { FoeGlass } from "./figure"
import { HURT, isReeling } from "./reeling"

/*
 * All of a Biter that moves by itself: how it flies with a whole book to carry, licks its
 * corners, leafs through itself, turns round like a page, points itself at the hero, and
 * tugs when its teeth are stuck.
 */

/** So large are its parts in a room. */
export const BITER_SCALE = 0.84

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** In which steps of a wind-up its covers do what. */
export type Opens = Readonly<Record<keyof typeof OPENS, number>>
const opensOf = ({ attack, reign }: Foe): Opens => {
  if (attack !== TRICK || !reign) return OPENS
  return reign.beat > 0 ? TRICK_OPENS.again : TRICK_OPENS.first
}
/** Its teeth are in something, and hold it there. */
const isStuck = ({ attack }: Foe) => attack === "stuck" || attack === DAZED
/** How long a lord has been greeting the hero. */
const hailedFor = ({ attack, reign }: Foe) =>
  attack === HAIL ? HAIL_STEPS - (reign?.hails ?? 0) : 0
const isInPair = ({ bond }: Foe) => !!bond

/** Its middle, about which it turns as it dives: so far ahead, and so far up. */
const MIDDLE = { x: 10, y: 66 }
/** Before it goes for somebody it leans this far the other way. */
const REARS = 0.75
/** But a knight salutes before the first of his lunges: bolt upright. */
const SALUTES = 1.5
/** On a floor it stands on its nose, however flat it came in. */
const STEEP = 1.3
/** How much of the way it turns in a step. */
const TURNS = { idle: 0.17, windup: 0.3, strike: 0.7, rest: 0.34 } as const
/** For so many steps it turns round, and it is never thinner than that. */
const ROUND = 13
const THIN = 0.3
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]

/** What was seen of each last. */
type Seen = { dive: number; facing: number; since: number }
const seen = new WeakMap<Foe, Seen>()

/** How steeply it points down, with its jaws first. */
const diveOf = (foe: Foe): number => {
  const { mood, moodSteps, attack, aimX, aimY } = foe
  if (foe.isAsleep || (isInPair(foe) && mood !== "strike")) return 0
  const aim = isInPair(foe) ? 0 : Math.atan2(aimY, Math.abs(aimX) || 1)
  switch (mood) {
    case "idle":
      return 0
    case "windup": {
      const { rears, opens } = opensOf(foe)
      if (moodSteps < rears) return 0
      const isSalute = attack === TRICK && !foe.reign?.beat
      return moodSteps < opens ? -(isSalute ? SALUTES : REARS) : aim
    }
    case "strike":
      return aim
    case "rest":
      if (!isStuck(foe)) return aim * 0.25
      return aimY > 0.15 ? Math.max(aim, STEEP) : aim
  }
}

const lookAt = (foe: Foe): Seen => {
  const last = seen.get(foe) ?? { dive: 0, facing: foe.facing, since: ROUND }
  const now = {
    dive: mix(last.dive, diveOf(foe), TURNS[foe.mood]),
    facing: foe.facing,
    since: last.facing === foe.facing ? last.since + 1 : 0,
  }
  seen.set(foe, now)
  return now
}

/** How wide it is as it turns round, from one side over its edge to the other. */
const wideOf = ({ since }: Seen): number => {
  const way = -Math.cos(Math.PI * smoothFrom(0, ROUND, since))
  const wide = Math.abs(way) < THIN ? THIN * (way < 0 ? -1 : 1) : way
  return wide / (NARROWED[since] ?? 1)
}

/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number, edge = 14) =>
  smoothFrom(from, from + edge, at) * (1 - smoothFrom(to - edge, to, at))

/** Its jaws go further apart by this. */
const jaws = (up: number, down: number): Pose => ({
  upper: { turn: -up },
  lower: { turn: down },
  gullet: { tall: (up + down) * 0.55 },
})

/** All of its pages, one after the other. */
const leaves = (make: (i: number) => Pose[string]): Pose =>
  Object.fromEntries([0, 1, 2, 3].map((i) => [`leaf${i}`, make(i)]))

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

/** A heavy stroke down, which lifts it, and slowly up again, while it sinks. */
const flies = (time: number, ahead: number, down: number): Pose => {
  const phase = time * 0.15
  const beat = Math.sin(phase + 0.6 * Math.sin(phase))
  const lift = Math.sin(phase + 1.3)
  const at = time % 460
  const licks = during(at, 70, 145)
  // It nods off over itself, sinks, and is awake again with a start.
  const nods = smoothFrom(190, 275, at) * (1 - smoothFrom(286, 291, at))
  const starts = during(at, 286, 312, 6)
  const chatters = during(at, 370, 430, 8)
  const blinks = during(time % 150, 0, 9, 4)
  const chew = Math.sin(time * 0.15 - 1) * 0.035 * (1 - nods)
  const clack = chatters * (0.07 + 0.1 * Math.sin(time * 0.85))
  const open = licks * 0.08 + clack + starts * 0.14
  const strong = 1 - nods * 0.6
  return merge(
    {
      body: {
        y: lift * 11 * strong + nods * 16 - starts * 14,
        turn:
          -beat * 0.05 +
          clamp(ahead * 0.03, -0.14, 0.14) +
          nods * 0.24 -
          starts * 0.12,
        tall: lift * 0.03 + starts * 0.05,
      },
      nearWing: {
        turn: beat * 0.55 * strong + starts * 0.5,
        tall: -Math.max(0, -beat) * 0.2,
      },
      farWing: {
        turn: -beat * 0.5 * strong,
        tall: -Math.max(0, -beat) * 0.15,
      },
      tongue: {
        wide: licks * 0.55,
        turn: licks * (-0.35 + Math.sin(time * 0.16) * 0.4),
      },
      eye: { y: nods * 4 },
      lid: {
        tall: blinks * (1 - nods) * 1.1 + nods * 1.05 - starts * 0.6,
        turn: clack * 0.5 - down * 0.01,
      },
      nearEar: {
        turn:
          nods * 0.5 -
          starts * 0.7 -
          chatters * 0.5 -
          during(at, 30, 46, 6) * 0.8,
      },
    },
    jaws(open + chew, open * 0.9 - chew * 0.6 + nods * 0.05),
  )
}

/** It strains to hold itself open, and a little more all the time. */
const strains = (foe: Foe): Pose => {
  const at = foe.moodSteps
  const { rears, opens, snaps } = opensOf(foe)
  const isOpen = smoothFrom(opens + (snaps - opens) * 0.6, snaps, at)
  const heaves = smoothFrom(rears, opens, at) * (1 - isOpen)
  const shake = Math.sin(at * 1.55) * (isOpen * 0.03 + heaves * 0.012)
  const draws = smoothFrom(opens + 8, snaps, at) * (at < snaps ? 1 : 0)
  const creeps = draws * 0.17
  const flutters = at > opens ? 0.05 + isOpen * 0.03 : 0
  return merge(
    {
      body: {
        y: Math.sin(at * 0.16) * 3 * isOpen,
        x: -draws * 10,
        tall: draws * 0.07,
        wide: draws * 0.03,
      },
      nearWing: { turn: Math.sin(at * 0.5) * 0.12 },
      farWing: { turn: -Math.sin(at * 0.5) * 0.12 },
      glow: { tall: shake * 3, wide: shake * 3 },
      tongue: { turn: Math.sin(at * 0.4) * 0.16 * (at < snaps ? isOpen : 0) },
    },
    jaws(creeps + shake, creeps - shake),
    leaves((i) => ({ turn: Math.sin(at * 0.9 - i * 1.3) * flutters })),
  )
}

/** All of it streams back from its teeth. */
const shoots = ({ moodSteps: at }: Foe): Pose =>
  merge(
    {
      nearWing: { turn: Math.sin(at * 1.3) * 0.08 },
      farWing: { turn: Math.sin(at * 1.3 + 1) * 0.08 },
    },
    leaves((i) => ({ turn: Math.sin(at * 1.4 - i * 1.5) * 0.06 })),
  )

/** It trembles like a knife in a board. Then it pulls, three times, each harder. */
const pulls = ({ moodSteps: at }: Foe): Pose => {
  const hums = Math.sin(at * 1.15) * Math.exp(-at * 0.1)
  const tug = (from: number, long: number) =>
    at > from && at < from + long
      ? Math.sin((Math.PI * (at - from)) / long) ** 2
      : 0
  const tugs = tug(28, 14) * 0.7 + tug(46, 14) * 0.85 + tug(64, 22) * 1.15
  const flap = Math.sin(at * 0.95) * tugs
  const pants = Math.sin(at * 0.3) * (1 - clamp(tugs, 0, 1))
  return merge(
    {
      all: { turn: hums * 0.16 - Math.sin(at * 0.09) * 0.03 },
      body: {
        x: -tugs * 16,
        wide: tugs * 0.17 + pants * 0.02,
        tall: -tugs * 0.12 - pants * 0.03,
        turn: hums * 0.08 + tugs * Math.sin(at * 0.6) * 0.05,
      },
      nearWing: { turn: hums * 0.5 + tugs * 1.5 + flap * 0.6 },
      farWing: { turn: -hums * 0.5 + tugs * 1.2 - flap * 0.6 },
      lid: { tall: tugs * 0.9 + pants * 0.15, turn: tugs * 0.3 },
      nearEar: { turn: hums * 0.7 - tugs * 0.9 },
    },
    jaws(-tugs * 0.1, -tugs * 0.1),
  )
}

/** It has bitten nothing but air: out of breath, with its tongue out. */
const pants = ({ moodSteps: at }: Foe): Pose => {
  const breath = Math.sin(at * 0.42)
  return merge(
    {
      body: { y: breath * 5, tall: breath * 0.04 },
      nearWing: { turn: Math.sin(at * 0.55) * 0.5 },
      farWing: { turn: -Math.sin(at * 0.55) * 0.5 },
      tongue: { turn: breath * 0.16 },
    },
    jaws(0, breath * 0.07),
  )
}

/** It bows, and then it smacks its lips at whoever it greets. */
const tastes = (at: number): Pose => {
  const bows = during(at, 0, 30, 10)
  const licks = during(at, 24, 46, 7)
  const flap = Math.sin(at * 0.5)
  return merge(
    {
      body: { turn: bows * 0.34 - licks * 0.16, y: bows * 10 },
      nearWing: { turn: flap * 0.14 },
      farWing: { turn: -flap * 0.14 },
      tongue: { wide: licks * 0.75, turn: Math.sin(at * 0.55) * licks * 0.45 },
      lid: { tall: bows * 0.9 },
    },
    jaws(licks * 0.14, licks * 0.16),
  )
}

/** Its covers clatter on, and its wings beat the air for a hold. */
const rattles = ({ stunSteps }: Foe): Pose => {
  const much = Math.min(1, stunSteps / 12)
  const beat = Math.sin(stunSteps * 1.25) * much
  return merge(
    {
      body: { turn: beat * 0.05 },
      nearWing: { turn: beat * 0.4 },
      farWing: { turn: -beat * 0.4 },
      tongue: { turn: beat * 0.3 },
    },
    jaws(beat * 0.05, beat * 0.05),
  )
}

const sleeps = (time: number): Pose => {
  const breath = Math.sin(time * 0.05)
  return merge(
    { nearWing: { turn: breath * 0.06 }, nearEar: { turn: breath * 0.05 } },
    jaws(breath * 0.02 + 0.02, 0),
  )
}

const acting = (foe: Foe, time: number, ahead: number, down: number): Pose => {
  if (foe.isAsleep) return sleeps(time)
  switch (foe.mood) {
    case "idle":
      if (isReeling(foe)) return rattles(foe)
      if (foe.attack === HAIL) return tastes(hailedFor(foe))
      return flies(time, ahead, down)
    case "windup":
      return isInPair(foe) ? flies(time, 0, 0) : strains(foe)
    case "strike":
      return shoots(foe)
    case "rest":
      return isStuck(foe) ? pulls(foe) : pants(foe)
  }
}

/** What its eye says. */
export const faceOf = (foe: Foe): string => {
  const { mood, moodSteps } = foe
  if (foe.isAsleep || foe.attack === HURT) return "shut"
  switch (mood) {
    case "idle":
      return "idle"
    case "windup": {
      const { rears, snaps } = opensOf(foe)
      if (moodSteps < rears) return "wide"
      return moodSteps < snaps ? "angry" : "pinned"
    }
    case "strike":
      return "angry"
    case "rest":
      if (!isStuck(foe)) return moodSteps < 8 ? "shut" : "tired"
      return moodSteps < 26 ? "dazed" : "wide"
  }
}

export const stirBiter: Stirs = ({ foe, time, ahead, down }) => {
  const last = lookAt(foe)
  const { dive, since } = last
  const turning = during(since, 0, ROUND, 5)
  const wide = wideOf(last)
  const drips = foe.isInked ? 1.6 + Math.sin(time * 0.15) * 0.2 : 0
  return merge(
    {
      all: {
        turn: dive,
        x: MIDDLE.x * (1 - Math.cos(dive)) - MIDDLE.y * Math.sin(dive),
        y: -MIDDLE.x * Math.sin(dive) - MIDDLE.y * (1 - Math.cos(dive)),
        wide: wide - 1,
      },
      body: { y: -turning * 8 },
      nearWing: { turn: turning * 0.5 },
      tail: { turn: -turning * 0.6 },
      drips: { tall: drips, wide: foe.isInked ? 1.12 : 0 },
    },
    acting(foe, time, ahead, down),
  )
}
