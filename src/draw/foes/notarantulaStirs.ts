import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStrike } from "@/src/sim/foes/notarantula"
import { LAST_SIGN } from "@/src/sim/foes/notarantulaPens"
import { willOf } from "@/src/sim/foes/notarantulaWill"
import { clamp01, smooth } from "../between"
import { HER_PLACE } from "../lords/notarantula"
import { createPoser, overshoot } from "../pose"
import { createSpring } from "../spring"
import type { FoeGlass } from "./figure"
import { isEnding, selfOf } from "./lastBreath"
import { type Act, actOf, type Part, strokeOf } from "./notarantulaActs"
import {
  footOf,
  LEG_NAMES,
  type LegName,
  MIDDLE,
  reachFor,
} from "./notarantulaLegs"

/*
 * All of the Notarantula in each step: what she acts, and what goes on by itself meanwhile.
 * Her feet stand on the floor, her body sways over them, and her belly comes after it.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Loose = Record<Part, number>

export const STARTLED_FOR = 8
const TURN = Math.PI * 2
/** She is drawn so much larger than her parts are. */
export const SIZE = 1.2
const gone = { wide: -1, tall: -1 }
const sized = (size: number) => ({ wide: size - 1, tall: size - 1 })

/** How she was in the step before, as each part of her goes on from there. */
const createBody = (foe: Foe) => {
  const start = actOf(foe).pose
  const loose = { stiffness: 0.16, damping: 0.78 }
  return {
    poser: createPoser<Part>(start),
    was: start,
    bellyX: createSpring(start.bodyX, loose),
    bellyY: createSpring(start.bodyY, loose),
    headX: createSpring(start.bodyX, { stiffness: 0.34, damping: 0.66 }),
    headY: createSpring(start.bodyY, { stiffness: 0.34, damping: 0.66 }),
    facing: foe.facing,
    sinceTurn: 1000,
    /** How much she is on her way, from 0 to 1. */
    goes: 0,
    walked: 0,
  }
}
const bodies = new WeakMap<Foe, ReturnType<typeof createBody>>()
const bodyOf = (of: Foe) => {
  const foe = selfOf(of)
  const body = bodies.get(foe) ?? createBody(foe)
  bodies.set(foe, body)
  return body
}

/** From 0 up to 1 and down again, between two steps of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.sin((Math.PI * (at - from)) / (to - from)) ** 2

/* How she walks: two and two across, with a tap for each pen, and hardly a nod above. */
const STRIDE = 96
const ON_FLOOR = 0.6
const PHASES: Readonly<Record<LegName, number>> = {
  nearA: 0,
  farB: 0.08,
  nearC: 0.5,
  farA: 0.56,
  nearB: 0.3,
  farC: 0.82,
}
const LIFTS = 34
const stepsOn = (act: Loose, walked: number, goes: number) => {
  if (goes < 0.02) return
  for (const name of LEG_NAMES) {
    const way = walked / (STRIDE / ON_FLOOR) + PHASES[name]
    const part = way - Math.floor(way)
    const isDown = part < ON_FLOOR
    const swings = (part - ON_FLOOR) / (1 - ON_FLOOR)
    const x = isDown ? 0.5 - part / ON_FLOOR : smooth(swings) - 0.5
    act[`${name}X`] += x * STRIDE * goes
    if (!isDown) act[`${name}Y`] -= Math.sin(swings * Math.PI) * LIFTS * goes
  }
  act.bodyTurn += 0.05 * goes
  act.headTurn -= 0.05 * goes
  act.bodyY += Math.abs(Math.sin((walked / STRIDE) * Math.PI)) * -5 * goes
}

/** She is seen from the other side now: her belly and her feet only get there bit by bit. */
const TURNS_IN = 15
const turnsRound = (act: Loose, since: number) => {
  if (since >= TURNS_IN + 8) return
  const swung = overshoot(clamp01(since / TURNS_IN))
  act.bellyX += 92 * (1 - swung)
  act.bodyY -= 26 * Math.sin(Math.PI * clamp01(since / TURNS_IN))
  act.headTurn += 0.16 * (1 - swung)
  LEG_NAMES.forEach((name, i) => {
    const part = clamp01((since - i * 1.4) / 9)
    const aside = -0.5 * footOf(name)[0]
    act[`${name}X`] += aside * (1 - smooth(part))
    if (part > 0) act[`${name}Y`] -= Math.sin(part * Math.PI) * 30
  })
}

/** What she does when there is nothing to do: she drums on the floor, and sees to her glasses. */
const DRUMS_EVERY = 190
const WIPES_EVERY = 330
const waits = (act: Loose, time: number) => {
  const at = time % DRUMS_EVERY
  const DRUMS: readonly LegName[] = ["farC", "nearC", "farB"]
  for (let round = 0; round < 3; round += 1) {
    DRUMS.forEach((name, i) => {
      const from = 20 + round * 19 + i * 5
      act[`${name}Y`] -= during(at, from, from + 9) * 26
    })
  }
  const pushes = during(time % WIPES_EVERY, 110, 160)
  act.far += pushes * 0.7
  act.farFore += pushes * 1.1
  act.headY -= pushes * 5
  // Her weight goes from one side to the other.
  act.bodyX += Math.sin(time / 41) * 4
  act.bodyTurn += Math.sin(time / 53) * 0.018
}

/** What her wind-ups do on and on, apart from the poses between which they go. */
const strains = (act: Loose, foe: Foe, time: number) => {
  const { attack, moodSteps } = foe
  const left = stepsToStrike(foe)
  const isIn = clamp01((moodSteps - STARTLED_FOR) / 10)
  const isHaul = attack === "bath" || (attack === "all" && moodSteps < 54)
  const isBull = attack === "carpet" || (attack === "all" && moodSteps < 92)
  if (isHaul) {
    // Hand over hand, and each time all of her goes up and down with it.
    const way = moodSteps / 9
    const isHung = attack === "bath" && left < 30
    const pulls = isIn * (isHung ? 0 : 1)
    act.nearCY += Math.sin(way * Math.PI) * 48 * pulls
    act.farCY -= Math.sin(way * Math.PI) * 48 * pulls
    act.near += Math.sin(way * Math.PI) * 0.35 * pulls
    act.far -= Math.sin(way * Math.PI) * 0.35 * pulls
    act.bodyY += Math.abs(Math.sin((way * Math.PI) / 2)) * 16 * pulls
    if (isHung) {
      act.bodyTurn += Math.sin(moodSteps * 0.3) * 0.07
      for (const name of ["nearA", "farA", "nearB", "farB"] as const) {
        act[`${name}X`] += Math.sin(moodSteps * 0.3 + footOf(name)[0]) * 14
      }
    }
  } else if (isBull && left > LAST_SIGN) {
    // Back over the floor, three times.
    const at = (moodSteps % 17) / 17
    const back = at < 0.55 ? 1 - smooth(at / 0.55) : smooth((at - 0.55) / 0.45)
    act.nearCX += (back * 84 - 34) * isIn
    act.nearCY -= at > 0.55 ? Math.sin((at - 0.55) * 7) * 30 * isIn : 0
    act.headY += Math.sin(at * TURN) * 4 * isIn
  } else if (attack === "cat") {
    act.bodyX += Math.sin(moodSteps * 0.16) * 7 * isIn
    act.headTurn += Math.sin(moodSteps * 0.16 - 0.9) * 0.1 * isIn
  }
  // She holds her breath, and yet all of her trembles, more and more.
  const tense = clamp01((36 - left) / 30)
  act.bodyTurn += Math.sin(time * 1.9) * 0.011 * tense
  act.nearCX += Math.sin(time * 2.3) * 2.4 * tense
  act.farCX += Math.sin(time * 2.1 + 1) * 2.4 * tense
}

/** What she does with herself while she does nothing. */
const rests = (act: Loose, { attack, moodSteps }: Foe, time: number) => {
  if (attack === "tired") {
    const pants = Math.sin(moodSteps * 0.42)
    act.bodyY += pants * 5
    act.bellyTall += pants * 0.05
    act.bellyWide -= pants * 0.04
    act.headY += Math.sin(moodSteps * 0.42 - 0.7) * 4
    // And she fans herself with the only feather that she has.
    const fans = clamp01((moodSteps - 12) / 8)
    act.nearFore += Math.sin(moodSteps * 0.62) * 0.42 * fans
    act.quill += Math.sin(moodSteps * 0.62 - 0.9) * 0.3 * fans
  } else if (attack === "reels") {
    act.bodyX += Math.sin(moodSteps / 9) * 17
    act.bodyTurn += Math.sin(moodSteps / 9 + 0.6) * 0.09
    act.near += Math.sin(moodSteps / 6) * 0.45
    act.far += Math.sin(moodSteps / 6 + 2) * 0.45
    LEG_NAMES.forEach((name, i) => {
      const taps = Math.sin(moodSteps / 5 + i * 1.9)
      act[`${name}Y`] -= Math.max(0, taps) * 16
      act[`${name}X`] += Math.cos(moodSteps / 5 + i * 1.9) * 10
    })
  } else if (attack === "touched") {
    // She rocks it, and can't keep her feet still.
    act.bodyTurn += Math.sin(time / 11) * 0.085
    act.bodyX += Math.sin(time / 11) * 9
    LEG_NAMES.forEach((name, i) => {
      const taps = Math.sin(time / 5.5 + (i % 2) * Math.PI)
      act[`${name}Y`] -= Math.max(0, taps) * 13
    })
  } else if (attack === "stab" && moodSteps < 17) {
    // They don't come out at once.
    act.bodyX -= Math.abs(Math.sin(moodSteps * 0.38)) * 16
    act.bodyTurn -= Math.abs(Math.sin(moodSteps * 0.38)) * 0.07
  }
}

const BELLY_UNDER = 84
/** Her belly lies on the floor and gets broader, and never goes into it. */
const laysDown = (act: Loose, bellyX: number, bellyY: number) => {
  const turn = act.bodyTurn
  const aside = -46 + act.bellyX + bellyX
  const at =
    act.bodyY - MIDDLE + aside * Math.sin(turn) + (-8 + act.bellyY + bellyY)
  const under = at + BELLY_UNDER * (1 + act.bellyTall)
  const over = Math.max(0, under + 2)
  // First it gives way, and then all of it is lifted.
  const squeezed = Math.min(0.3, (over / BELLY_UNDER) * 0.7)
  act.bellyTall -= squeezed
  act.bellyWide += squeezed * 0.6
  act.bellyY -= Math.max(0, over - squeezed * BELLY_UNDER)
}

/** A foot that goes somewhere else is lifted for it. */
const liftsFeet = (act: Loose, was: Act, goal: Act) => {
  for (const name of LEG_NAMES) {
    const moved = Math.abs(goal[`${name}X`] - was[`${name}X`])
    const isLow = goal[`${name}Y`] > -12
    if (isLow) act[`${name}Y`] -= clamp(moved * 1.6 - 2, 0, 22)
  }
}

/** So far the pens in her wig are off to the side as they lie. */
const EARS = 1.12
const EARS_UP = 0.14

/** In the web is a place for her, where she is a seal from then on: see `testament.ts`. */
const GOES = { from: 46, until: 74, small: 0.5 }
/** The middle of her is so high over her feet as she hangs there. */
const HER_MIDDLE = 92
/** Up on her thread, with a swing to it, to where there is a place for her. */
const goesUp = (foe: Foe) => {
  const { x, y, facing, moodSteps } = foe
  const part = isEnding(foe)
    ? clamp01((moodSteps - GOES.from) / (GOES.until - GOES.from))
    : 0
  if (part === 0) return null
  const far = smooth(part)
  const size = 1 + (GOES.small - 1) * far ** 2
  const swing = Math.sin(part * Math.PI * 2) * (1 - part)
  return {
    x: (((HER_PLACE.x - x) * facing) / SIZE) * far + swing * 46,
    y: ((HER_PLACE.y - y) / SIZE + HER_MIDDLE * size) * far,
    turn: swing * -0.22,
    wide: size - 1,
    tall: size - 1,
  }
}

export const stirs: Stirs = ({ foe, time, ahead, flung }) => {
  const { attack, mood, moodSteps } = foe
  const body = bodyOf(foe)
  if (body.facing !== foe.facing) {
    body.facing = foe.facing
    body.sinceTurn = 0
  } else body.sinceTurn += 1

  const isAsleep = attack === "wake"
  const goal = body.poser(actOf(foe))
  const act: Loose = { ...goal }
  liftsFeet(act, body.was, goal)
  body.was = goal

  const isIdle = mood === "idle" && attack === ""
  const isGoing = isIdle && Math.abs(foe.vx) > 1
  // Who flies by the rules isn't thought to walk.
  body.walked += ahead / SIZE
  body.goes += ((isGoing ? 1 : 0) - body.goes) * 0.22
  const left = stepsToStrike(foe)
  const isSigned = left <= LAST_SIGN || (mood === "strike" && attack !== "cat")

  if (mood === "windup") strains(act, foe, time)
  else if (mood === "rest") rests(act, foe, time)
  else if (isIdle) waits(act, time * (1 - Math.round(body.goes)))
  if (mood === "idle") stepsOn(act, body.walked, body.goes)
  turnsRound(act, body.sinceTurn)
  // Her pens stay where they are. The rest of her goes, and her wig jumps off her head.
  act.bodyX += flung() * 20
  act.bodyY += Math.abs(flung()) * 9
  act.bodyTurn += flung() * 0.1
  act.headTurn += flung(2) * 0.24
  act.near -= flung(3) * 0.5
  act.far += flung(4) * 0.5

  const breathes = Math.sin(time / (isAsleep ? 30 : 22))
  act.bellyTall += breathes * (isAsleep ? 0.06 : 0.028)
  act.bellyWide -= breathes * (isAsleep ? 0.03 : 0.016)
  act.headY += Math.sin(time / (isAsleep ? 30 : 22) - 0.8) * (isAsleep ? 5 : 2)
  act.bodyY += breathes * 2

  // What is heavy comes later, and goes too far.
  const bellyX = clamp(body.bellyX.step(act.bodyX) - act.bodyX, -34, 34)
  const bellyY = clamp(body.bellyY.step(act.bodyY) - act.bodyY, -34, 34)
  const headX = clamp(body.headX.step(act.bodyX) - act.bodyX, -14, 14)
  const headY = clamp(body.headY.step(act.bodyY) - act.bodyY, -16, 16)
  if (foe.y >= foe.homeY - 1) laysDown(act, bellyX, bellyY)

  const { slipped } = willOf(foe)
  const isReeling = attack === "reels"
  const wig = isReeling ? 50 : slipped * 20
  const since = LAST_SIGN - left
  const pricked = isSigned
    ? left === -Infinity || since < 0 || since > 8
      ? 1
      : overshoot(clamp01(since / 5))
    : act.ears
  const ear = EARS + (EARS_UP - EARS) * pricked
  const twitches = isIdle ? during(time % 127, 40, 52) * 0.5 : 0

  // Ink runs down into the pens that she is about to use.
  const swells = clamp01((moodSteps - 14) / 34)
  const isInky = attack === "stab" || attack === "sign"
  const inked = isInky
    ? mood === "windup"
      ? swells * 0.65 + (left <= LAST_SIGN ? 0.2 : 0)
      : mood === "strike"
        ? 0.6
        : 0
    : 0
  const isHot = attack === "stamp" && (mood === "windup" || mood === "strike")
  const seal = isHot
    ? clamp01((moodSteps - 30) / 40) * 0.85 +
      (isSigned ? 0.2 : 0) +
      (mood === "strike" ? 0.85 : 0) * (1 - clamp01((moodSteps - 30) / 40))
    : isEnding(foe)
      ? clamp01((moodSteps - 50) / 16) * 0.9
      : 0

  const stroke = attack === "sign" ? strokeOf(foe).at : moodSteps
  const isSwept =
    isInky &&
    (left <= 2 ||
      (mood === "strike" &&
        (stroke < 3 || (attack === "sign" && stroke >= 33 && moodSteps < 80))))
  const thin = isSwept && mood === "strike" ? 1 - (stroke % 33) * 0.28 : 1
  const falls =
    attack === "stamp" && mood === "strike" ? clamp01((foe.vy - 8) / 16) : 0

  const torso = { x: act.bodyX, y: act.bodyY, turn: act.bodyTurn }
  const legs = Object.assign(
    {},
    ...LEG_NAMES.map((name) =>
      reachFor(name, torso, [act[`${name}X`], act[`${name}Y`]], act.knees),
    ),
  )
  const isHeld = attack === "touched"
  const ends = isEnding(foe)
  const goes = goesUp(foe)
  return {
    ...(goes ? { all: goes } : {}),
    thread:
      ends && moodSteps > 38
        ? { tall: clamp01((moodSteps - 38) / 5) - 1 }
        : gone,
    ...legs,
    body: torso,
    belly: {
      x: act.bellyX + bellyX,
      y: act.bellyY + bellyY,
      turn: act.bellyTurn - bellyX * 0.006,
      wide: act.bellyWide,
      tall: act.bellyTall,
    },
    hotSeal: sized(seal),
    head: {
      x: act.headX + headX,
      y: act.headY + headY,
      turn: act.headTurn + (ahead > 1 ? 0.03 : 0),
    },
    curls: {
      y: wig - Math.abs(flung(2)) * 26,
      turn: flung(3) * 0.2 + slipped * 0.14 + (isReeling ? 0.1 : 0),
    },
    knot: { y: act.knot + headY * 0.5 },
    nearSpare: {
      y: act.knot + headY * 0.5,
      turn: ear - twitches,
      tall: 0.4 * pricked,
    },
    farSpare: {
      y: act.knot + headY * 0.5,
      turn: -ear,
      tall: 0.4 * pricked,
    },
    nearArm: { turn: -act.near },
    nearFore: { turn: -act.nearFore },
    farArm: { turn: -act.far },
    farFore: { turn: -act.farFore },
    quill: isHeld
      ? gone
      : {
          // It stands up straight, however she holds it.
          turn: act.quill + act.near + act.nearFore - act.bodyTurn,
          ...sized(1 + act.quillSize),
        },
    nearInk: sized(inked),
    farInk: sized(inked),
    arc: isSwept ? { wide: 0, tall: thin - 1 } : gone,
    streaks: { wide: falls - 1, tall: falls * 1.2 - 1 },
  }
}
