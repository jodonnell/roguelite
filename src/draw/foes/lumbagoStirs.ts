import type { Foe } from "@/src/sim/foes/foe"
import { WINDUP } from "@/src/sim/foes/lumbago"
import type { FoeGlass } from "./figure"
import { BONES } from "./lumbagoPoses"

/*
 * All of a Lumbago that moves by itself: how it shuffles and turns round, its little
 * habits, its bones as they fall into place, and its light.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = Record<string, Readonly<Record<string, number>>>

/** For so many steps it turns round, with its head first. */
const TURNS = 20
const turned = new WeakMap<Foe, { facing: number; at: number }>()

/** How much of its turn is still to come, from 1 to 0. */
const turnLeft = (foe: Foe, time: number) => {
  const last = turned.get(foe)
  if (last?.facing !== foe.facing) {
    const at = last ? time : time - TURNS
    turned.set(foe, { facing: foe.facing, at })
  }
  const since = time - (turned.get(foe)?.at ?? 0)
  const part = Math.min(1, since / TURNS)
  return 1 - part * part * (3 - 2 * part)
}

/** From 0 up to 1 and back, between these two steps. */
const bell = (step: number, from: number, to: number) => {
  const part = (step - from) / (to - from)
  return part <= 0 || part >= 1 ? 0 : Math.sin(part * Math.PI) ** 0.7
}

/** What it does while nothing happens comes back after so long. */
const HABITS = 620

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
export const eyesLook = ({ mood, moodSteps, isAsleep }: Foe): string => {
  if (isAsleep) return "shut"
  if (mood === "idle") return "idle"
  if (mood === "strike") return "shut"
  if (mood === "rest") return moodSteps < 84 ? "dazed" : "idle"
  if (moodSteps < WINDUP.gathers) return "wide"
  if (moodSteps >= WINDUP.slips) return "wide"
  return moodSteps < WINDUP.stretches ? "strained" : "shut"
}

/** Its free hand is a fist in its back, until it lets go of that. */
export const handLook = ({ mood, moodSteps }: Foe): string =>
  mood === "idle" || (mood === "windup" && moodSteps < WINDUP.bones[3])
    ? "idle"
    : mood

export const mouthLook = ({ mood, moodSteps, isAsleep }: Foe): string => {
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

const habits = (pose: Pose, time: number) => {
  const at = time % HABITS
  // It nods off, and is awake again with a start.
  const nods = bell(at, 70, 190) * (at < 176 ? 1 : 0)
  const starts = bell(at, 176, 196)
  // It rubs the place where it hurts.
  const rubs = bell(at, 270, 400)
  // It looks up at its own light: is that still on?
  const looks = bell(at, 470, 560)
  const rub = Math.sin(time * 0.3) * rubs
  pose.v4 = { turn: nods * 0.16 - looks * 0.12 }
  pose.neck = { turn: nods * 0.34 - starts * 0.2 - looks * 0.3 }
  pose.shade = { y: nods * 7 - starts * 14 - looks * 8 }
  pose.v2 = { turn: -rubs * 0.14 - starts * 0.1 }
  pose.farUpper = { turn: rub * 0.1 }
  pose.farLower = { turn: -rub * 0.22 }
  pose.browNear = { y: -looks * 8 - starts * 9 + nods * 4 }
  pose.browFar = { y: -looks * 8 - starts * 9 + nods * 4 }
}

/** It bends over to the other side by standing up in between. */
const turnsRound = (pose: Pose, left: number) => {
  const lean = [0.24, 0.3, 0.38, 0.32, 0.18]
  BONES.forEach((name, i) => {
    const turn = (pose[name]?.turn ?? 0) - 2 * lean[i] * left
    pose[name] = { ...pose[name], turn }
  })
  pose.pole = { ...pose.pole, turn: (pose.pole?.turn ?? 0) + 0.32 * left }
  pose.neck = { ...pose.neck, turn: (pose.neck?.turn ?? 0) + 2.36 * left }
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
  const left = turnLeft(foe, time)
  if (mood === "windup") windsUp(pose, moodSteps)
  else if (mood === "rest") rests(pose, moodSteps)
  else if (mood === "idle" && !foe.isAsleep) {
    if (foe.vx !== 0) walks(pose, walked)
    else habits(pose, time)
    turnsRound(pose, left)
  }
  const sway = Math.sin(time * 0.045)
  const last = pose.v4?.turn ?? 0
  pose.v4 = { ...pose.v4, turn: last + (mood === "idle" ? sway * 0.03 : 0) }
  return pose
}
