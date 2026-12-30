import { type Hero, isPlunging, swingPhase } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  type Aim,
  type Ease,
  easeIn,
  easeOut,
  type Numbers,
  overshoot,
} from "../pose"

/*
 * How a hero of glass moves: a pose for all that it can do, and how it gets from
 * one into the next. It faces right with its feet at 0, 0. The timing of blows
 * comes from the rules, and is only shown here.
 */

/** The places of hands and weapon are moved and turned with the upper body. */
const STAND = {
  /** The whole of it, turned about the feet and stretched. */
  lean: 0,
  tall: 1,
  y: 0,
  /** The upper body, turned about the hips. */
  bodyX: 0,
  bodyY: 0,
  bodyTurn: 0,
  helmX: 0,
  helmY: 0,
  helmTurn: 0,
  /** Where the weapon is held, and which way it points: 0 is ahead. */
  weaponX: 60,
  weaponY: -60,
  weaponTurn: -1.12,
  nearHandX: 60,
  nearHandY: -60,
  farHandX: -46,
  farHandY: -62,
  nearLegX: 18,
  nearLegY: 0,
  nearLegTurn: 0,
  farLegX: -17,
  farLegY: 0,
  farLegTurn: 0,
  /** 1 while light comes through it. */
  light: 1,
}
export type HeroNumber = keyof typeof STAND
export type HeroPose = Numbers<HeroNumber>
type Change = Partial<HeroPose>

export const standing: HeroPose = STAND

/** The weapon at a place, held by the near hand. */
const hold = (x: number, y: number, turn: number): Change => ({
  weaponX: x,
  weaponY: y,
  weaponTurn: turn,
  nearHandX: x,
  nearHandY: y,
})
/** The same, by both hands. */
const holdBoth = (x: number, y: number, turn: number): Change => ({
  ...hold(x, y, turn),
  farHandX: x - Math.cos(turn) * 13,
  farHandY: y - Math.sin(turn) * 13,
})

/** Behind the back, tip down. It gets there over the head. */
const DRAGGED = -3.42

const wideLegs: Change = {
  nearLegX: 30,
  nearLegTurn: -0.35,
  farLegX: -28,
  farLegY: -3,
  farLegTurn: 0.25,
}
const tuckedLegs: Change = {
  nearLegX: 20,
  nearLegY: -14,
  nearLegTurn: -0.7,
  farLegX: -12,
  farLegY: -10,
  farLegTurn: 0.6,
}

const idle = (time: number): Change => {
  const breath = Math.sin(time * 0.065)
  return {
    bodyY: 1.5 + breath * 2,
    ...hold(60, -60 + breath, -1.12 + Math.sin(time * 0.065 - 0.7) * 0.035),
    farHandY: -62 + breath * 1.5,
  }
}

/** `stride` goes round once for every two steps of the feet. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.13,
    bodyY: 3 - bob * 9,
    bodyTurn: swing * 0.05,
    weaponX: -46 - swing * 5,
    weaponY: -58 - bob * 3,
    weaponTurn: DRAGGED + bob * 0.09,
    farHandX: -46 - swing * 5,
    farHandY: -58 - bob * 3,
    nearHandX: 46 - swing * 16,
    nearHandY: -66 - Math.max(0, -swing) * 12,
    nearLegX: 8 + swing * 14,
    nearLegY: -Math.max(0, lift) * 13,
    nearLegTurn: -swing * 0.85,
    farLegX: -6 - swing * 14,
    farLegY: -Math.max(0, -lift) * 13,
    farLegTurn: swing * 0.85,
  }
}

const rising: Change = {
  lean: 0.05,
  bodyTurn: -0.04,
  ...hold(48, -70, -2.5),
  farHandX: -46,
  farHandY: -50,
  nearLegX: 24,
  nearLegY: -12,
  nearLegTurn: -0.55,
  farLegX: -16,
  farLegY: -2,
  farLegTurn: 0.75,
}
const falling: Change = {
  lean: 0.04,
  bodyTurn: 0.06,
  ...hold(60, -92, -1.3),
  farHandX: -58,
  farHandY: -96,
  nearLegX: 24,
  nearLegY: -5,
  nearLegTurn: -0.3,
  farLegX: -22,
  farLegY: -9,
  farLegTurn: 0.3,
}

type Cut = Readonly<{ windup: Change; cut: Change; ease: Ease }>

/** From over the head down to the ground. */
const downCut: Cut = {
  windup: {
    lean: -0.13,
    tall: 1.06,
    bodyTurn: -0.12,
    helmTurn: -0.1,
    ...holdBoth(-2, -112, -2.75),
  },
  cut: {
    lean: 0.16,
    tall: 0.93,
    bodyX: 12,
    bodyTurn: 0.12,
    ...hold(70, -62, -0.2),
    farHandX: -50,
    farHandY: -72,
  },
  ease: (part) => 1.05 - 1.05 * (1 - part) ** 4.4,
}
/** The next one comes up again. */
const upCut: Cut = {
  windup: {
    lean: 0.15,
    tall: 0.88,
    bodyY: 8,
    bodyTurn: 0.1,
    ...holdBoth(40, -52, -0.06),
  },
  cut: {
    lean: -0.06,
    tall: 1.07,
    bodyX: 8,
    bodyTurn: -0.1,
    helmTurn: -0.08,
    ...hold(44, -104, -2.15),
    farHandX: -48,
    farHandY: -52,
  },
  ease: (part) => 1 - (1 - part ** 1.25) ** 1.6,
}

const plungeWindup: Change = {
  tall: 0.9,
  ...tuckedLegs,
  ...holdBoth(8, -118, 1.2),
}
const plunging: Change = {
  tall: 1.12,
  ...tuckedLegs,
  nearLegY: -20,
  farLegY: -16,
  ...holdBoth(6, -76, Math.PI / 2),
}
const slammed: Change = {
  lean: 0.12,
  bodyY: 13,
  ...wideLegs,
  ...holdBoth(50, -62, 0.1),
}

const dashing: Change = {
  lean: 0.42,
  tall: 0.84,
  weaponX: -44,
  weaponY: -66,
  weaponTurn: -3.58,
  farHandX: -44,
  farHandY: -66,
  nearHandX: 12,
  nearHandY: -58,
  nearLegX: 6,
  nearLegY: -8,
  nearLegTurn: 0.9,
  farLegX: -18,
  farLegY: -12,
  farLegTurn: 1.2,
}

const hurt: Change = {
  lean: -0.38,
  bodyTurn: -0.1,
  helmTurn: -0.22,
  ...hold(64, -84, -0.75),
  farHandX: -30,
  farHandY: -112,
  nearLegX: 26,
  nearLegY: -8,
  nearLegTurn: -0.8,
  farLegX: -4,
  farLegY: -4,
  farLegTurn: -0.4,
}

/** Flat on its back, with the weapon beside it, and then its light goes out. */
const fallen: Change = {
  lean: -1.62,
  y: -52,
  helmTurn: -0.1,
  helmY: 6,
  weaponX: -24,
  weaponY: 49,
  weaponTurn: 1.8,
  nearHandX: 44,
  nearHandY: -92,
  farHandX: -50,
  farHandY: -104,
  nearLegX: 2,
  nearLegTurn: 0.5,
  farLegX: -26,
  farLegTurn: 0.35,
}
const FLUNG_STEPS = 14
const LYING_STEPS = 44
const DARK_STEPS = 46

const cheering = (time: number): Change => {
  const hop = Math.abs(Math.sin(time * 0.13))
  return {
    y: -hop * 26,
    tall: 0.96 + hop * 0.08,
    ...hold(44, -122, -1.45 + Math.sin(time * 0.13) * 0.14),
    farHandX: -50,
    farHandY: -118,
    nearLegTurn: -hop * 0.3,
    farLegTurn: hop * 0.3,
  }
}

const smooth = (from: number, to: number, value: number) => {
  const part = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}

const blend = (from: Change, to: Change, part: number): Change => {
  const names = Object.keys({ ...from, ...to }) as HeroNumber[]
  return Object.fromEntries(
    names.map((name) => {
      const a = from[name] ?? STAND[name]
      return [name, a + ((to[name] ?? STAND[name]) - a) * part]
    }),
  )
}

/**
 * A blow that lands holds everything still in the first step that cuts. The
 * blade is this many steps ahead, so that it is seen on what it hits.
 */
const CUT_AHEAD = 1.5

export type Clock = Readonly<{
  time: number
  stride: number
  /** Steps since a plunge has landed. */
  sinceSlam: number
}>

const SLAM_STEPS = 14

const isRunning = ({ isGrounded, vx }: Hero) => isGrounded && Math.abs(vx) > 1

export const isCutting = ({ hero, stats }: Run) =>
  swingPhase(hero, stats) === "active"

const aim = (
  key: string,
  steps: number,
  ease: Ease,
  ...changes: Change[]
): Aim<HeroNumber> => ({
  key,
  steps,
  ease,
  pose: Object.assign({}, STAND, ...changes),
})

const swingAim = (run: Run, legs: Change): Aim<HeroNumber> | null => {
  const { hero, stats } = run
  const phase = swingPhase(hero, stats)
  const { windup, cut, ease } = hero.swings % 2 ? downCut : upCut
  const { swings, moveSteps } = hero
  switch (phase) {
    case "windup":
      return aim(`windup ${swings}`, stats.windup, easeOut, windup, legs)
    case "active":
      return {
        ...aim(`cut ${swings}`, stats.active, ease, cut, legs),
        at: moveSteps - stats.windup + CUT_AHEAD,
      }
    case "recovery": {
      const steps = stats.recovery
      return aim(`recovery ${swings}`, steps, easeIn, idle(0), legs)
    }
    case null:
      return null
  }
}

/** What the hero is up to in this step. */
export const aimOf = (run: Run, clock: Clock): Aim<HeroNumber> => {
  const { hero, ending, endingSteps } = run
  const { time, stride, sinceSlam } = clock
  if (ending === "fallen") {
    if (endingSteps < FLUNG_STEPS) return aim("flung", 5, overshoot, hurt)
    if (endingSteps < LYING_STEPS) return aim("lying", 15, overshoot, fallen)
    return aim("dark", DARK_STEPS, (part) => part, fallen, { light: 0.32 })
  }
  if (ending === "won" && hero.isGrounded && hero.move === "free") {
    return aim("cheering", 10, overshoot, cheering(time))
  }
  if (hero.move === "hurt") return aim("hurt", 5, overshoot, hurt)
  if (hero.move === "dash") return aim("dash", 3, easeOut, dashing)
  if (hero.move === "plunge") {
    return isPlunging(hero)
      ? aim("plunge", 3, overshoot, plunging)
      : aim("plunge windup", 5, easeOut, plungeWindup)
  }

  const ways = running(stride)
  const air = blend(rising, falling, smooth(-7, 9, hero.vy))
  const legsOf = (change: Change): Change => ({
    nearLegX: change.nearLegX,
    nearLegY: change.nearLegY,
    nearLegTurn: change.nearLegTurn,
    farLegX: change.farLegX,
    farLegY: change.farLegY,
    farLegTurn: change.farLegTurn,
  })
  const legs = !hero.isGrounded
    ? legsOf(air)
    : Math.abs(hero.vx) > 5
      ? legsOf(ways)
      : wideLegs
  const swing = swingAim(run, legs)
  if (swing) return swing
  if (!hero.isGrounded) return aim("air", 7, easeOut, air)
  if (sinceSlam < (isRunning(hero) ? 4 : SLAM_STEPS)) {
    return aim("slam", 4, overshoot, slammed)
  }
  return isRunning(hero)
    ? aim("run", 9, overshoot, ways)
    : aim("idle", 10, overshoot, idle(time))
}

/** What its eyes show. */
export type Mood = "calm" | "fierce" | "hurt"

export const moodOf = ({ hero, ending }: Run): Mood => {
  if (hero.move === "hurt" || ending === "fallen") return "hurt"
  return hero.move === "free" ? "calm" : "fierce"
}
