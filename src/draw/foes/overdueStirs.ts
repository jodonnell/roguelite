import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { isSpent, WINDUP } from "@/src/sim/foes/overdue"
import type { FoeGlass } from "./figure"
import { isReeling } from "./reeling"

/*
 * All of an Overdue that moves by itself: the wave that goes through its train, how it
 * turns round, and the little things that it does while it waits for a hero to pay.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** Its train, from its hips to its last flounce. */
const TIERS = ["train1", "train2", "train3", "train4"] as const

/** For so many steps it turns round. */
const TURNS = 18
/** It is never flat, however it is turned. */
const THIN = 0.4
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]

type Seen = { facing: number; x: number; since: number }
const seen = new WeakMap<Foe, Seen>()

/** How many steps ago it has begun to turn round. */
const sinceTurnOf = (foe: Foe): number => {
  const { facing, x } = foe
  const last = seen.get(foe) ?? { facing, x, since: TURNS }
  const isElsewhere = Math.abs(last.x - x) > foe.width / 2
  const hasTurned = last.facing !== facing && !isElsewhere
  const now = { facing, x, since: hasTurned ? 0 : last.since + 1 }
  seen.set(foe, now)
  return now.since
}

const swing = (part: number) => part * part * (3 - 2 * part)
/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 3 * Math.sin((Math.PI * (at - from)) / (to - from)) ** 2)

const wideOf = (since: number): number => {
  const way = -Math.cos(Math.PI * swing(clamp(since / TURNS, 0, 1)))
  const wide = Math.abs(way) < THIN ? THIN * (way < 0 ? -1 : 1) : way
  return wide / (NARROWED[since] ?? 1)
}

const tiers = (make: (i: number) => Pose[string]): Pose =>
  Object.fromEntries(TIERS.map((name, i) => [name, make(i)]))

/** One long wave goes through all of it, from its chin to its hem: so it swims. */
const swims = (time: number, pace: number, much: number): Pose => ({
  all: { y: Math.sin(time * pace) * 5 },
  gown: { turn: Math.sin(time * pace + 1) * 0.035 * much },
  head: { turn: -Math.sin(time * pace + 0.6) * 0.05 * much },
  ...tiers((i) => ({
    turn: Math.sin(time * pace - 0.4 - i * 0.95) * (0.07 + i * 0.055) * much,
    // Air goes through it, and each hem opens and closes after the one before.
    tall: Math.sin(time * pace * 1.6 - i * 1.15) * 0.07,
  })),
})

/** It reads the bill, looks over its glasses, pushes them up, and says hush. */
const waits = (time: number, ahead: number): Pose => {
  const goes = clamp(Math.abs(ahead) / 4, 0, 1)
  const at = time % 620
  const reads = during(at, 40, 190)
  const pushes = during(at, 205, 262)
  const hushes = during(at, 380, 480)
  const nod = reads * Math.sin(time * 0.16)
  return {
    head: {
      turn: reads * 0.2 - pushes * 0.13 - hushes * 0.1 + goes * 0.06,
      y: reads * 4,
      x: hushes * 5,
    },
    glasses: { y: reads * 7 + (pushes > 0.9 ? -5 : 0) },
    farArm: { turn: -reads * 0.55, x: reads * 5 },
    bill: { turn: nod * 0.1, wide: reads * 0.35 },
    arm: { turn: -pushes * 0.95 - hushes * 0.75, x: -pushes * 2 },
    hand: { turn: -pushes * 0.9 - hushes * 1.15 + nod * 0.1 },
    mouth: { wide: -hushes * 0.45, tall: hushes * 0.5 + nod * 0.14 },
    browNear: { y: -hushes * 5 - pushes * 3 + reads * 3, turn: hushes * 0.2 },
    browFar: { y: -hushes * 7 + reads * 3, turn: -hushes * 0.2 },
    bun: { turn: nod * 0.04 },
  }
}

/** It strains against its own train, and the more the longer. */
const holds = ({ moodSteps }: Foe): Pose => {
  const held = clamp((moodSteps - WINDUP.points) / 20, 0, 1)
  const strains = Math.sin(moodSteps * 1.5) * held
  const sways = Math.sin(moodSteps * 0.28)
  return {
    gown: { turn: -held * 0.05 + strains * 0.008 },
    arm: { turn: strains * 0.02 },
    ...tiers((i) => ({
      turn:
        held * 0.035 +
        strains * 0.012 * i +
        sways * 0.02 * i * (1 - held * 0.5),
    })),
  }
}

/** Its back heaves, and everything that hangs from it dangles. */
const pants = (steps: number): Pose => {
  const breath = Math.sin(steps * 0.22)
  return {
    gown: { tall: breath * 0.06, y: -breath * 2 },
    head: { turn: breath * 0.07, y: breath * 2 },
    mouth: { tall: breath * 0.25 },
    arm: { turn: Math.sin(steps * 0.11) * 0.1 },
    farArm: { turn: Math.sin(steps * 0.11 + 1) * 0.1 },
    ...tiers((i) => ({ turn: Math.sin(steps * 0.16 - i * 0.8) * 0.05 })),
  }
}

/** A blow goes through its gown as through a carpet that is beaten. */
const quakes = ({ stunSteps }: Foe): Pose =>
  tiers((i) => ({
    turn: Math.sin(stunSteps * 0.9 + i * 1.2) * stunSteps * 0.012,
    tall: Math.sin(stunSteps * 0.9 + i) * stunSteps * 0.008,
  }))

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

const acting = (foe: Foe, time: number, ahead: number): Pose => {
  switch (foe.mood) {
    case "idle":
      if (isReeling(foe)) return quakes(foe)
      if (isSpent(foe)) return pants(foe.moodSteps)
      if (foe.purse > 0) return swims(time, 0.16, 1.3)
      return merge(swims(time, 0.065, 1), waits(time, ahead))
    case "windup":
      return holds(foe)
    case "strike":
      // All of it ripples, like a flag in a storm.
      return tiers((i) => ({
        turn: Math.sin(foe.moodSteps * 0.75 - i * 1.1) * (0.03 + i * 0.035),
      }))
    case "rest":
      return pants(foe.moodSteps)
  }
}

export const stirOverdue: Stirs = ({ foe, time, ahead }) => {
  const since = sinceTurnOf(foe)
  const turning = during(since, 0, TURNS + 8)
  return merge(
    {
      all: { wide: wideOf(since) - 1 },
      // It rears as it goes about, and its train comes after.
      head: { turn: turning * 0.08, y: turning * 5 },
      ...tiers((i) => ({ turn: turning * (0.05 + i * 0.03) })),
    },
    foe.isAsleep ? {} : acting(foe, time, ahead),
  )
}
