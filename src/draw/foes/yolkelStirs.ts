import type { Foe } from "@/src/sim/foes/foe"
import { lagOf, WINDUP } from "@/src/sim/foes/yolkel"
import type { FoeGlass } from "./figure"

/*
 * All of a Yolkel that moves by itself: how it toddles, turns and fidgets, strains in
 * its wind-up, and leaves a streak as it flies.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>
type Moment = Parameters<Stirs>[0]

/** In which steps of its wind-up each of a row begins with each part of it. */
export const timesOf = (foe: Pick<Foe, "id">) => ({
  gathers: WINDUP.gathers + lagOf(foe),
  opens: WINDUP.opens + lagOf(foe),
  snaps: WINDUP.snaps + lagOf(foe),
})

/** For so many steps it turns round, with a hop. */
const TURNS = 10
/** So many steps go by from one habit to the next, and this long is one. */
const HABIT_EVERY = 112
const HABIT_STEPS = 80
/** It walks so far with one foot. */
const STRIDE = 9
/** It is as fast as this as it comes down. */
const FAST = 17
/** The length of its streak. */
const STREAK = 110

const seen = new WeakMap<Foe, { facing: number; since: number }>()
const sinceTurn = (foe: Foe) => {
  const last = seen.get(foe) ?? { facing: foe.facing, since: TURNS }
  const since = last.facing === foe.facing ? last.since + 1 : 0
  seen.set(foe, { facing: foe.facing, since })
  return Math.min(1, since / TURNS)
}

/** Up and down again between these two parts of a while, smoothly. */
const swell = (part: number, from: number, to: number) => {
  if (part <= from || part >= to) return 0
  const at = (part - from) / (to - from)
  return Math.min(1, Math.sin(at * Math.PI) * 1.6)
}

/** Its helmet slips, and is pushed up. It taps its foot. It practises being tall. */
const HABITS: readonly ((part: number) => Pose)[] = [
  (part) => {
    const slips = swell(part, 0, 0.62)
    const pushes = swell(part, 0.42, 1)
    return {
      cap: { y: slips * 20 - pushes * 8, turn: slips * 0.26 },
      nearWing: { turn: pushes * 2.5 },
      egg: {
        turn: slips * 0.17 - pushes * 0.13,
        y: slips * 2 - pushes * 2,
        tall: pushes * 0.06 - slips * 0.06,
      },
    }
  },
  (part) => {
    const taps = swell(part, 0, 1)
    return {
      egg: { turn: -taps * 0.16, x: -taps * 3 },
      farLeg: { turn: -taps * Math.max(0, Math.sin(part * 50)) * 0.7 },
      cap: { y: -taps * Math.max(0, Math.sin(part * 50 - 0.9)) * 4 },
      nearWing: { turn: taps * 1 },
      farWing: { turn: -taps * 1 },
    }
  },
  (part) => {
    const proud = swell(part, 0, 1)
    return {
      // It stands on its toes for that, and its arm trembles.
      egg: { y: -proud * 5, tall: proud * 0.06, turn: -proud * 0.12 },
      yolk: { tall: proud * 0.12 },
      eyes: { tall: -proud * 0.16 },
      cap: { y: -proud * 3 },
      farWing: { turn: -proud * (2.6 + Math.sin(part * 90) * 0.12) },
      nearWing: { turn: proud * 0.3 },
      farLeg: { x: -proud * 5, tall: proud * 0.3 },
      nearLeg: { x: proud * 5, tall: proud * 0.3 },
    }
  },
]

const stands = ({ foe, time, walked, ahead }: Moment): Pose => {
  if (foe.isAsleep) return {}
  const turned = sinceTurn(foe)
  const hop = Math.sin(turned * Math.PI)
  if (ahead !== 0) {
    // Its whole weight goes from one foot to the other, and its helmet comes after.
    const pace = Math.sin(walked / STRIDE)
    const late = Math.sin(walked / STRIDE - 0.9)
    const up = Math.abs(Math.cos(walked / STRIDE))
    return {
      egg: { turn: pace * 0.19, x: pace * 4, y: -up * 6 - hop * 7 },
      cap: { turn: -late * 0.13, y: -Math.abs(late) * 5 },
      farLeg: {
        turn: Math.cos(walked / STRIDE) * 0.65,
        y: -Math.max(0, -pace) * 9,
      },
      nearLeg: {
        turn: -Math.cos(walked / STRIDE) * 0.65,
        y: -Math.max(0, pace) * 9,
      },
      nearWing: { turn: 0.7 + late * 0.5 },
      farWing: { turn: -0.7 + late * 0.5 },
    }
  }
  const count = Math.floor(time / HABIT_EVERY)
  const at = (time % HABIT_EVERY) / HABIT_STEPS
  const habit = at < 1 ? HABITS[count % HABITS.length](at) : {}
  const breath = Math.sin(time * 0.075)
  const { egg = {}, cap = {}, nearWing = {}, farWing = {}, yolk = {} } = habit
  // It can't wait: it bobs in its knees, and its helmet is always a little late.
  const bob = Math.sin(time * 0.15)
  const late = Math.sin(time * 0.15 - 1)
  return {
    ...habit,
    egg: {
      ...egg,
      y: (egg.y ?? 0) - hop * 9 + bob * 1.5,
      tall: (egg.tall ?? 0) - bob * 0.045,
      wide: -hop * 0.24 + bob * 0.035,
      turn: (egg.turn ?? 0) + Math.sin(time * 0.05) * 0.05,
    },
    cap: {
      ...cap,
      y: (cap.y ?? 0) + late * 1.5 - hop * 5,
      turn: (cap.turn ?? 0) - hop * 0.3,
    },
    yolk: { tall: (yolk.tall ?? 0) + breath * 0.04 },
    nearWing: { turn: (nearWing.turn ?? 0) + breath * 0.1 + hop },
    farWing: { turn: (farWing.turn ?? 0) - breath * 0.1 - hop },
  }
}

/** It holds its breath, and trembles with all that wants to get out. */
const strains = ({ foe }: Moment): Pose => {
  const { opens, snaps } = timesOf(foe)
  const { moodSteps } = foe
  if (moodSteps < opens + 8 || moodSteps >= snaps) return {}
  const part = (moodSteps - opens - 8) / (snaps - opens - 8)
  const shakes = Math.sin(moodSteps * 1.7) * part
  return {
    yolk: { tall: part * 0.12, x: shakes * 1.4 },
    shine: { tall: part * 0.5, wide: part * 1.1 },
    cap: { y: -part * 8, turn: shakes * 0.07 },
    nearWing: { turn: Math.sin(moodSteps * 1.3) * 0.16 },
    farWing: { turn: Math.sin(moodSteps * 1.3 + 1) * 0.16 },
  }
}

/** It leans the way that it flies, with a streak of its yolk behind it. */
const flies = ({ foe: { moodSteps }, ahead, down }: Moment): Pose => {
  const speed = Math.hypot(ahead, down)
  const begins = Math.max(0, 1.7 - moodSteps / 7)
  const falls = Math.max(0, down / FAST - 0.35) * 1.5
  const long = Math.min(1, (moodSteps * speed) / STREAK)
  const streak = Math.min(1, Math.max(begins, falls)) * long
  const flaps = Math.sin(moodSteps * 1.1)
  return {
    all: { turn: ahead * 0.016 * Math.sign(-down || 1) },
    smear: {
      turn: Math.atan2(ahead, -down),
      tall: streak,
      wide: streak > 0.02 ? Math.min(1, 0.7 + streak * 0.3) : 0,
    },
    nearWing: { turn: down > 0 ? flaps * 0.3 : 0 },
    farWing: { turn: down > 0 ? flaps * 0.3 : 0 },
  }
}

/** It rocks on its round end, kicks, and is out of breath. */
const pants = ({ foe: { moodSteps } }: Moment): Pose => {
  const sits = Math.max(
    0,
    Math.min(1, (moodSteps - 15) / 8, (56 - moodSteps) / 8),
  )
  const rocks = Math.sin(moodSteps * 0.24) * sits * (1 - moodSteps / 110)
  const heaves = Math.sin(moodSteps * 0.42) * sits
  return {
    egg: { turn: rocks * 0.15, x: rocks * 3 },
    yolk: { tall: heaves * 0.08 },
    cap: { y: -heaves * 5 },
    farLeg: { turn: Math.sin(moodSteps * 0.5) * 0.28 * sits },
    nearLeg: { turn: Math.sin(moodSteps * 0.5 + 2) * 0.28 * sits },
  }
}

/** It jumps out of its shell, all but its feet, and its helmet out of its hands. */
export const winceYolkel: NonNullable<FoeGlass["winces"]> = ({
  much,
  away,
}) => ({
  egg: { x: away * much * 5, turn: away * much * 0.3, tall: -much * 0.12 },
  yolk: { tall: much * 0.5, turn: away * much * 0.2 },
  eyes: { tall: -much * 0.3 },
  mouth: { tall: -much * 0.2 },
  cap: { y: -much * 40, x: away * much * 9, turn: away * much * 0.6 },
  nearWing: { turn: much * 2.2 },
  farWing: { turn: -much * 2.2 },
  farLeg: { turn: -much * 0.7, x: much * 5 },
  nearLeg: { turn: much * 0.45, x: -much * 5 },
})

export const stirYolkel: Stirs = (moment) => {
  switch (moment.foe.mood) {
    case "idle":
      return stands(moment)
    case "windup":
      return strains(moment)
    case "strike":
      return flies(moment)
    case "rest":
      return pants(moment)
  }
}
