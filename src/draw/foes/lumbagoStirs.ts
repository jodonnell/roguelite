import type { Foe } from "@/src/sim/foes/foe"
import { WINDUP } from "@/src/sim/foes/lumbago"
import type { FoeGlass } from "./figure"
import { BONES } from "./lumbagoPoses"
import { HURT, isReeling } from "./reeling"

/*
 * All of a Lumbago that moves by itself: how it shuffles and turns round, its little
 * habits, its bones as they fall into place, and its light.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = Record<string, Readonly<Record<string, number>>>

/** For so many steps it turns round, with its head first. */
const TURNS = 20
/** What each did last, and since when. */
type Seen = { facing: number; turnedAt: number; stoodAt: number; stops: number }
const seen = new WeakMap<Foe, Seen>()

const lookAt = (foe: Foe, time: number): Seen => {
  const { facing } = foe
  const last = seen.get(foe) ?? {
    facing,
    turnedAt: time - TURNS,
    stoodAt: time,
    stops: 0,
  }
  if (last.facing !== facing) Object.assign(last, { facing, turnedAt: time })
  if (foe.vx !== 0 || foe.mood !== "idle") {
    if (time - last.stoodAt > 1) last.stops += 1
    last.stoodAt = time
  }
  seen.set(foe, last)
  return last
}

/** How much of its turn is still to come, from 1 to 0. */
const turnLeft = ({ turnedAt }: Seen, time: number) => {
  const part = Math.min(1, (time - turnedAt) / TURNS)
  return 1 - part * part * (3 - 2 * part)
}

/** From 0 up to 1 and back, between these two steps. */
const bell = (step: number, from: number, to: number) => {
  const part = (step - from) / (to - from)
  return part <= 0 || part >= 1 ? 0 : Math.sin(part * Math.PI) ** 0.7
}

/** Something that it does while nothing happens, so long after it has stopped. */
type Habit = (pose: Pose, at: number, time: number) => void

/** Its light goes out for these steps of the last sign, and is back in between. */
const isOutAt = (moodSteps: number) => {
  const since = moodSteps - WINDUP.slips
  return (since >= 1 && since < 4) || (since >= 7 && since < 9)
}

/** How its light is now. */
export const lightLook = ({ mood, moodSteps, isAsleep }: Foe): string => {
  if (isAsleep || mood === "strike") return "strike"
  if (mood === "windup") {
    if (moodSteps < WINDUP.bones[2]) return "idle"
    return isOutAt(moodSteps) ? "rest" : "windup"
  }
  if (mood === "rest") {
    // A bad contact: it tries a few times before it stays on.
    const tries = moodSteps > 62 && moodSteps % 19 < 4
    return tries || moodSteps > 98 ? "idle" : "strike"
  }
  return "idle"
}

/** What its eyes say. */
export const eyesLook = (foe: Foe): string => {
  const { mood, moodSteps, isAsleep, attack } = foe
  if (isAsleep || attack === HURT) return "shut"
  if (mood === "idle") return "idle"
  if (mood === "strike") return "shut"
  if (mood === "rest") return moodSteps < 84 ? "dazed" : "idle"
  if (moodSteps < WINDUP.gathers) return "wide"
  if (moodSteps >= WINDUP.slips) return "wide"
  return moodSteps < WINDUP.stretches ? "strained" : "bliss"
}

/** Its free hand is a fist in its back, until it lets go of that. */
export const handLook = ({ mood, moodSteps }: Foe): string =>
  mood === "idle" || (mood === "windup" && moodSteps < WINDUP.bones[3])
    ? "idle"
    : mood

export const mouthLook = (foe: Foe): string => {
  const { mood, moodSteps, isAsleep, attack } = foe
  if (attack === HURT) return "ow"
  if (isAsleep || mood === "idle") return "idle"
  if (mood === "strike") return "ow"
  if (mood === "rest") return moodSteps < 84 ? "ow" : "idle"
  if (moodSteps < WINDUP.gathers) return "oh"
  if (moodSteps >= WINDUP.slips) return "oh"
  return moodSteps < WINDUP.stretches ? "teeth" : "yawn"
}

const walks = (pose: Pose, walked: number) => {
  // Two short steps to each of its stick.
  const step = Math.sin(walked * 0.14)
  const tap = Math.sin(walked * 0.07)
  pose.nearFoot = { y: -Math.max(0, step) * 8, x: step * 8 }
  pose.farFoot = { y: -Math.max(0, -step) * 8, x: -step * 8 }
  pose.pole = { turn: step * 0.03 }
  pose.v3 = { turn: tap * 0.07 }
  pose.v5 = { turn: -tap * 0.09 }
  pose.neck = { x: tap * 5, turn: -step * 0.05 }
  pose.nearLower = { turn: -tap * 0.16 }
  pose.cane = { turn: tap * 0.2 }
}

/** It rubs the place where it hurts, with its back pressed out. */
const rubs: Habit = (pose, at, time) => {
  const part = bell(at, 16, 120)
  const rub = Math.sin(time * 0.3) * part
  pose.v1 = { turn: -part * 0.26 }
  pose.v2 = { turn: -part * 0.2 }
  // Its stick stays where it stands, here and below.
  pose.nearUpper = { turn: part * 0.4 }
  pose.farUpper = { turn: rub * 0.2 }
  pose.farLower = { turn: -rub * 0.44 }
  pose.neck = { turn: -part * 0.14, x: rub * 2 }
  pose.browNear = { y: part * 4, turn: part * 0.2 }
  pose.browFar = { y: part * 4, turn: -part * 0.2 }
}

/** It nods off over its stick, and is awake again with a start. */
const nodsOff: Habit = (pose, at) => {
  const nods = Math.min(1, Math.max(0, (at - 16) / 90)) * (at < 124 ? 1 : 0)
  const starts = bell(at, 124, 146)
  pose.v4 = { turn: nods * 0.2 - starts * 0.16 }
  pose.v5 = { turn: nods * 0.14 - starts * 0.14 }
  pose.nearUpper = { turn: starts * 0.16 - nods * 0.2 }
  pose.cane = { y: -nods * 12 }
  pose.neck = { turn: nods * 0.3 - starts * 0.2 }
  pose.shade = { y: nods * 9 - starts * 16 }
  pose.browNear = { y: nods * 6 - starts * 12 }
  pose.browFar = { y: nods * 6 - starts * 12 }
}

/** It looks up at its own shade: is the light still on? */
const looksUp: Habit = (pose, at) => {
  const part = bell(at, 20, 110)
  pose.v4 = { turn: -part * 0.2 }
  pose.v5 = { turn: -part * 0.2 }
  pose.nearUpper = { turn: part * 0.2 }
  pose.neck = { turn: -part * 0.3 }
  pose.shade = { y: -part * 10, turn: part * 0.12 }
  pose.browNear = { y: -part * 11, turn: -part * 0.2 }
  pose.browFar = { y: -part * 11, turn: part * 0.2 }
}
/** It does one of them each time that it stops. */
const HABITS = [rubs, nodsOff, looksUp]

/** And if it stands there for long, the next one after so many steps. */
const HABIT_EVERY = 190

/** The blow rattles up through it, from bone to bone. */
const jolts = (pose: Pose, { stunSteps }: Foe) => {
  const much = Math.min(1, stunSteps / 12)
  BONES.forEach((name, i) => {
    pose[name] = { x: Math.sin(stunSteps * 1.3 + i * 1.5) * 4.5 * much }
  })
  pose.shade = { turn: Math.sin(stunSteps * 0.8) * 0.16 * much }
}

/** How much further back each of these is turned as it still looks the other way. */
const MIRRORED: Readonly<Record<string, number>> = {
  pole: 0.32,
  v1: -0.48,
  v2: -0.6,
  v3: -0.76,
  v4: -0.64,
  v5: -0.36,
  neck: 2.36,
  nearUpper: 3.1,
  nearLower: 0.9,
  cane: -1.8,
  farUpper: -0.34,
  farLower: 2.2,
}

/** It bends over to the other side by standing up in between. */
const turnsRound = (pose: Pose, left: number) => {
  for (const [name, by] of Object.entries(MIRRORED)) {
    pose[name] = { ...pose[name], turn: (pose[name]?.turn ?? 0) + by * left }
  }
}

const windsUp = (pose: Pose, moodSteps: number) => {
  // Each bone falls into place with a jerk that goes up through all that is over it.
  for (const from of WINDUP.bones) {
    const since = moodSteps - from
    if (since < 0 || since > 8) continue
    const jerk = Math.sin((since / 8) * Math.PI)
    pose.shade = { y: -jerk * 9 }
    pose.mast = { y: -jerk * 5 }
  }
  const since = moodSteps - WINDUP.stretches
  if (since < 0) {
    if (moodSteps > WINDUP.gathers + 8 && moodSteps < WINDUP.bones[0]) {
      pose.neck = { x: Math.sin(moodSteps * 2.1) * 1.6 }
    }
    return
  }
  if (moodSteps < WINDUP.slips) {
    // A good long stretch gets longer, and it shivers with joy at its end.
    const part = since / (WINDUP.slips - WINDUP.stretches)
    const shiver = Math.sin(moodSteps * 1.7) * 0.03 * part
    for (const name of BONES) pose[name] = { y: -part * 1.6 }
    pose.nearUpper = { turn: -part * 0.16 + shiver }
    pose.farUpper = { turn: part * 0.16 - shiver }
    pose.neck = { turn: -part * 0.1 }
    pose.maw = { tall: part * 0.2 }
    return
  }
  pose.neck = { x: Math.sin(moodSteps * 2.4) * 1.5 }
}

const rests = (pose: Pose, moodSteps: number) => {
  const pants = Math.sin(moodSteps * 0.2)
  const rub = Math.sin(moodSteps * 0.34) * (moodSteps > 20 ? 1 : 0)
  const tires = moodSteps < 84 ? 1 : 0
  pose.shade = { y: -pants * 5 * tires, turn: pants * 0.03 }
  pose.neck = { turn: Math.sin(moodSteps * 0.1) * 0.12 * tires }
  pose.v3 = { turn: pants * 0.06 * tires }
  pose.farLower = { turn: rub * 0.24 * tires }
}

export const stirs: Stirs = ({ foe, time, walked }) => {
  const { mood, moodSteps } = foe
  const pose: Pose = {}
  const last = lookAt(foe, time)
  if (mood === "windup") windsUp(pose, moodSteps)
  else if (mood === "rest") rests(pose, moodSteps)
  else if (isReeling(foe)) jolts(pose, foe)
  else if (mood === "idle" && !foe.isAsleep) {
    if (foe.vx !== 0) walks(pose, walked)
    else {
      const since = time - last.stoodAt
      const which = last.stops + Math.floor(since / HABIT_EVERY)
      HABITS[which % HABITS.length](pose, since % HABIT_EVERY, time)
    }
    turnsRound(pose, turnLeft(last, time))
  }
  const sway = Math.sin(time * 0.045)
  const turn = (pose.v4?.turn ?? 0) + (mood === "idle" ? sway * 0.03 : 0)
  pose.v4 = { ...pose.v4, turn }
  return pose
}
