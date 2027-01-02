import { Container, Graphics } from "pixi.js"
import {
  DRAWERS,
  isOpenLock,
  LIP,
  LOCKS,
  SHOULDERS,
  type Tall,
} from "@/src/sim/foes/tallboyarBody"
import { clamp01, mix, smooth } from "../between"
import { createPart } from "../glass/part"
import { SNEEZES } from "../lords/tallboyar"
import { createSpring } from "../spring"
import type { Beat, Plight } from "./beat"
import { HALF_SIZE, MIDDLE } from "./chest"
import type { Feels } from "./drawers"
import { brow, eyeball, face, hat, lid, moustache, nose, pupil } from "./head"
import { gullet, tongue, upperTeeth } from "./maw"

/*
 * His head, and how it acts: the eyes go first, then brows and moustache, and his hat comes
 * last. What of it can be struck stays where it is.
 */

type At = Readonly<{ x: number; y: number }>
export type HeadMoment = Readonly<{
  tall: Tall
  feels: Feels
  beat: Beat
  plight: Plight
  hero: At
  /** The hand that he looks at before he looks at somebody. */
  hand: At | null
  time: number
  /** So many steps after the last blow, or -1 before it. */
  ends: number
}>

/** Each of these swings to where it should be. */
type Mien = Readonly<{
  /** How far down his lids are, left and right: -40 is wide open, and 44 is shut. */
  leftLid: number
  rightLid: number
  /** How far his brows are down, and how cross they are. */
  leftBrow: number
  rightBrow: number
  cross: number
  /** How large his pupils are. */
  pupils: number
  /** How far his moustache is up, and how it curls. */
  lifts: number
  curls: number
  /** His nose, drawn long or flat, and up. */
  nose: number
  sniffs: number
  /** His hat: how far over, and how high. */
  tilt: number
  hop: number
  /** How far his own mouth is open behind who stands on his lip. */
  mouth: number
  teeth: number
  tongue: number
}>
const CALM: Mien = {
  leftLid: -14,
  rightLid: -14,
  leftBrow: 0,
  rightBrow: 0,
  cross: 0.06,
  pupils: 1,
  lifts: 0,
  curls: 0,
  nose: 0,
  sniffs: 0,
  tilt: 0,
  hop: 0,
  mouth: 0,
  teeth: 0,
  tongue: 0,
}
const NAMES = Object.keys(CALM) as (keyof Mien)[]
const QUICK = [0.34, 0.62] as const
const FOLLOWS: Readonly<Record<keyof Mien, readonly [number, number]>> = {
  leftLid: QUICK,
  rightLid: QUICK,
  pupils: QUICK,
  leftBrow: [0.2, 0.7],
  rightBrow: [0.18, 0.7],
  cross: [0.18, 0.7],
  lifts: [0.14, 0.76],
  curls: [0.11, 0.8],
  nose: [0.3, 0.76],
  sniffs: [0.22, 0.7],
  tilt: [0.05, 0.86],
  hop: [0.13, 0.78],
  mouth: [0.22, 0.66],
  teeth: [0.6, 0.3],
  tongue: [0.16, 0.74],
}

const SHUT = 44

const winds = (moment: HeadMoment): Mien => {
  const { beat, tall } = moment
  const { attack, gathers, holds, sign } = beat
  const isBlind = sign > 0.3
  if (attack === "slaps" || attack === "grabs" || attack === "claps") {
    if (gathers === 0) {
      // He feels about with his hand, and is curious.
      return {
        ...CALM,
        leftBrow: -16,
        rightBrow: 8,
        leftLid: -28,
        curls: 0.1,
        tongue: 0.3,
      }
    }
    // He takes aim, with one eye shut and his tongue out, and then he dares not look.
    return {
      ...CALM,
      leftLid: isBlind ? SHUT : mix(-36, -6, holds),
      rightLid: isBlind ? SHUT : mix(-36, SHUT, Math.min(1, holds * 2.4)),
      leftBrow: -32 * gathers + 30 * holds,
      rightBrow: -32 * gathers + 48 * holds,
      cross: 0.3 * holds,
      pupils: 1 - 0.3 * gathers,
      lifts: 12 * gathers,
      curls: 0.34 * gathers,
      nose: 0.12 * holds,
      sniffs: -10 * gathers,
      tilt: -0.045 * gathers * (moment.hand && moment.hand.x > MIDDLE ? -1 : 1),
      tongue: 0.4 + 0.6 * gathers,
    }
  }
  if (attack === "shuts" && tall.which === LIP) {
    return {
      ...CALM,
      leftLid: isBlind ? SHUT : -38,
      rightLid: isBlind ? SHUT : -38,
      leftBrow: -34 * gathers + 26 * holds,
      rightBrow: -34 * gathers + 26 * holds,
      cross: 0.5 * holds,
      pupils: 1 - 0.35 * gathers,
      lifts: 86 * gathers + 10 * holds,
      curls: 0.5 * gathers,
      sniffs: -38 * gathers,
      nose: -0.14 * gathers,
      hop: -16 * gathers,
      mouth: 0.84 * gathers + 0.16 * holds,
      teeth: 1,
    }
  }
  if (attack === "leans") {
    return {
      ...CALM,
      leftLid: isBlind ? SHUT : mix(-34, SHUT, beat.heaves),
      rightLid: isBlind ? SHUT : mix(-34, SHUT, beat.heaves),
      leftBrow: -26 * gathers + 34 * holds + 30 * beat.heaves,
      rightBrow: -26 * gathers + 34 * holds + 30 * beat.heaves,
      hop: -10 * beat.heaves,
      cross: -0.24 * gathers + 0.6 * holds,
      pupils: 1 - 0.25 * gathers,
      lifts: 6 * holds,
      nose: -0.1 * holds,
      tilt: tall.lean * 0.1,
      curls: -0.1 * gathers,
    }
  }
  return { ...CALM, cross: 0.34, leftLid: -4, rightLid: -4 }
}

/** Ah. Ah! And then out with it, and never in his life has he felt so light. */
const ending = (steps: number, time: number): Mien => {
  if (steps < SNEEZES) {
    // It comes, it goes away again, and it comes for good.
    const first = clamp01(steps / 12) - clamp01((steps - 14) / 6) * 0.7
    const tickles = Math.max(first, smooth(clamp01((steps - 20) / 16)))
    const shakes = Math.sin(time * 1.9) * tickles
    return {
      ...CALM,
      leftLid: mix(-30, 30, tickles) + shakes * 3,
      rightLid: mix(-30, 22, tickles) - shakes * 3,
      leftBrow: -30 * tickles,
      rightBrow: -36 * tickles,
      cross: -0.4 * tickles,
      pupils: 0.5,
      lifts: 26 * tickles + shakes * 5,
      curls: 0.35 * tickles,
      nose: -0.16 * tickles + shakes * 0.05,
      sniffs: -26 * tickles,
      hop: -12 * tickles,
      mouth: 0.75 * tickles,
    }
  }
  const since = steps - SNEEZES
  if (since < 16) {
    return {
      ...CALM,
      leftLid: SHUT,
      rightLid: SHUT,
      leftBrow: 24,
      rightBrow: 24,
      cross: 0.6,
      lifts: -14,
      curls: -0.9,
      nose: 0.5,
      sniffs: 14,
      hop: -44,
      mouth: 1,
      teeth: 1,
      tongue: 1,
    }
  }
  // He looks after his socks for a while, and then he sleeps, with a smile.
  const sleeps = smooth(clamp01((since - 90) / 50))
  const breathes = Math.sin(time * 0.05)
  return {
    ...CALM,
    leftLid: mix(4, SHUT, sleeps),
    rightLid: mix(-4, SHUT, sleeps),
    leftBrow: -16,
    rightBrow: -16,
    cross: -0.3,
    pupils: 1.25,
    lifts: 12 + breathes * 4,
    curls: 0.42,
    tilt: 0.06,
  }
}

const mienOf = (moment: HeadMoment): Mien => {
  const { beat, feels, plight, time, tall, ends } = moment
  if (ends >= 0) return ending(ends, time)
  if (feels === "asleep" || feels === "gone") {
    const isGone = feels === "gone"
    const snore = isGone ? 0 : Math.sin(time * 0.05)
    return {
      ...CALM,
      leftLid: SHUT,
      rightLid: SHUT,
      leftBrow: 8,
      rightBrow: 8,
      lifts: snore * 5,
      nose: snore * 0.04,
    }
  }
  if (feels === "yawns") {
    return {
      ...CALM,
      leftLid: SHUT,
      rightLid: SHUT,
      leftBrow: -24,
      rightBrow: -24,
      cross: -0.2,
      lifts: 60,
      curls: 0.4,
      sniffs: -24,
      hop: -18,
      mouth: 0.8,
      teeth: 1,
    }
  }
  if (plight === "slapped") {
    return {
      ...CALM,
      leftLid: 4,
      rightLid: 16,
      leftBrow: -26,
      rightBrow: -12,
      cross: -0.34,
      pupils: 0.72,
      curls: -0.3 + Math.sin(time * 0.3) * 0.08,
      tilt: 0.11,
      tongue: 0.9,
    }
  }
  if (feels === "worn") {
    const huff = Math.sin(time * 0.24)
    return {
      ...CALM,
      leftLid: 14,
      rightLid: 18,
      leftBrow: 4,
      rightBrow: 2,
      cross: -0.26,
      lifts: huff * 9,
      curls: -0.14 + huff * 0.12,
      nose: huff * 0.06,
      tilt: 0.05,
      hop: 5,
      tongue: 0.7,
    }
  }
  if (beat.mood === "windup") return winds(moment)
  if (beat.mood === "strike") {
    const isBite = beat.attack === "shuts" && tall.which === LIP
    return {
      ...CALM,
      leftLid: isBite ? SHUT : -40,
      rightLid: isBite ? SHUT : -40,
      leftBrow: isBite ? 20 : -30,
      rightBrow: isBite ? 20 : -30,
      cross: isBite ? 0.6 : 0.1,
      pupils: 0.7,
      curls: isBite ? -0.3 : 0.2,
      // His teeth are gone again as soon as they have met.
      teeth: isBite && beat.steps < 5 ? 1 : 0,
    }
  }
  if (beat.mood === "rest" && beat.attack === "shuts" && tall.which === LIP) {
    // He chews, and looks for what should be in there.
    const chew = Math.sin(time * 0.4)
    return {
      ...CALM,
      leftLid: 6,
      rightLid: -22,
      leftBrow: 10,
      rightBrow: -24 + chew * 4,
      cross: 0.1,
      lifts: chew * 11,
      curls: -chew * 0.16,
      nose: chew * 0.09,
      sniffs: -Math.max(0, chew) * 8,
      tilt: 0.03 * chew,
    }
  }
  // He chews on his moustache, and sniffs now and then.
  const chews = time % 420 < 90 ? Math.sin(time * 0.35) : 0
  const sniff = time % 300 > 268 ? Math.abs(Math.sin(time * 0.6)) : 0
  const isBlinking = time % 210 < 8
  const low = feels === "wild" ? -4 : -14
  return {
    ...CALM,
    leftLid: isBlinking ? SHUT : low,
    rightLid: isBlinking ? SHUT : low,
    leftBrow: time % 640 < 70 ? -18 : 0,
    cross: feels === "wild" ? 0.34 : 0.06,
    lifts: chews * 5,
    curls: Math.sin(time * 0.03) * 0.03 + chews * 0.07,
    nose: sniff * 0.1,
    sniffs: -sniff * 6,
    tilt: Math.sin(time * 0.017) * 0.008,
  }
}

const createEye = (i: number, side: 1 | -1) => {
  const { x, y } = LOCKS[i]
  const ball = createPart(eyeball)
  const hole = createPart(pupil).view
  const cover = createPart(lid)
  // His left is his right, turned over: what is painted once is soon there.
  const hair = createPart(brow).view
  hair.scale.x = side
  // What is over the eye is cut off, as his lid is behind his forehead.
  const edge = new Graphics().circle(0, 0, 43).fill("#ffffff")
  const inside = new Container({
    children: [edge, ball.view, hole, cover.view],
  })
  inside.mask = edge
  const view = new Container({ children: [inside, hair] })
  view.position.set(x, y)
  view.scale.set(HALF_SIZE)
  let look = { x: 0, y: 0 }
  return {
    view,
    draw(
      mien: Record<keyof Mien, number>,
      { tall, plight, feels, hero, hand, beat, time }: HeadMoment,
      flash: boolean,
    ) {
      const isOver = tall.left[i] <= 0
      const own = side < 0 ? mien.leftLid : mien.rightLid
      // One that has had enough is swollen shut.
      const down = isOver ? SHUT : Math.max(-40, Math.min(SHUT, own))
      cover.view.position.y = down - SHUT
      cover.view.rotation = side * mien.cross * 0.5
      const isCurious = beat.mood === "windup" && beat.gathers === 0 && hand
      const at = isCurious ? hand : { x: hero.x, y: hero.y - 60 }
      const way = Math.atan2(at.y - y, at.x - x)
      const isDazed = plight === "slapped" || feels === "worn"
      const roll = isDazed
        ? time * (plight === "slapped" ? 0.26 : 0.14) * side
        : way
      look = {
        x: mix(look.x, Math.cos(roll) * 13, 0.4),
        y: mix(look.y, Math.sin(roll) * 13, 0.4),
      }
      hole.position.set(look.x, look.y)
      hole.scale.set(Math.max(0.4, mien.pupils))
      const lift = side < 0 ? mien.leftBrow : mien.rightBrow
      hair.position.set(-side * mien.cross * 10, -58 + lift * 0.62)
      hair.rotation = side * mien.cross
      ball.flash(flash)
      cover.flash(flash && isOver)
      inside.scale.set(flash ? 1.08 : isOpenLock(tall, i) ? 1 : 0.97)
    },
  }
}

const BRIM = -226
/** How tall his mouth is at most, in pixels of the hall. */
const MOUTH_TALL = 158
const LIP_Y = DRAWERS[LIP].y

export const createHead = () => {
  const ofHead = (glass: Parameters<typeof createPart>[0]) => {
    const part = createPart(glass)
    part.view.position.set(MIDDLE, SHOULDERS)
    part.view.scale.set(HALF_SIZE)
    return part
  }
  const headGlass = ofHead(face).view
  const hatView = ofHead(hat).view
  hatView.pivot.y = BRIM
  const eyes = [createEye(4, -1), createEye(5, 1)]
  const whiskers = [-1, 1].map((side) => {
    const { view } = ofHead(moustache)
    view.scale.x *= side
    return view
  })
  const inside = createPart(gullet).view
  inside.position.set(MIDDLE, LIP_Y)
  const teeth = createPart(upperTeeth).view
  teeth.position.set(MIDDLE, LIP_Y)
  teeth.scale.set(HALF_SIZE)
  const licks = createPart(tongue).view
  const knobs = createPart(nose)
  const at = LOCKS[6]

  const springs = Object.fromEntries(
    NAMES.map((name) => {
      const [stiffness, damping] = FOLLOWS[name]
      return [name, createSpring(CALM[name], { stiffness, damping })]
    }),
  ) as Record<keyof Mien, ReturnType<typeof createSpring>>
  const read = () =>
    Object.fromEntries(
      NAMES.map((name) => [name, springs[name].now()]),
    ) as Record<keyof Mien, number>
  let was = read()
  let now = was
  let swells = 0
  let key = ""
  return {
    /** Behind his lip. */
    behind: [
      headGlass,
      hatView,
      ...eyes.map(({ view }) => view),
      inside,
      ...whiskers,
      teeth,
    ],
    /** In front of it. */
    front: [licks, knobs.view],
    /** A poke at one of his eyes, or at his nose, which is worse. */
    poke(at: number) {
      const isNose = at === 6
      const isLeft = at === 4
      const [own, other] = isLeft
        ? ([springs.leftBrow, springs.rightBrow] as const)
        : ([springs.rightBrow, springs.leftBrow] as const)
      springs.hop.kick(isNose ? -24 : -17)
      springs.tilt.kick(isNose ? 0 : isLeft ? 0.045 : -0.045)
      springs.curls.kick(isNose ? 0.2 : 0.11)
      springs.lifts.kick(9)
      // The poked eye is screwed up, and the other can't believe it.
      own.kick(isNose ? -16 : 15)
      other.kick(-20)
      if (isNose) {
        springs.nose.kick(0.2)
        springs.tongue.kick(0.3)
      } else springs[isLeft ? "leftLid" : "rightLid"].set(SHUT)
      springs.pupils.set(0.45)
    },
    step(moment: HeadMoment) {
      const { beat, plight, tall, ends } = moment
      const mien = mienOf(moment)
      was = now
      for (const name of NAMES) {
        springs[name].step(mien[name])
        if (beat.mood === "strike") springs[name].step(mien[name])
      }
      if (ends === SNEEZES) {
        springs.hop.kick(-30)
        springs.curls.kick(-0.25)
        springs.nose.kick(0.3)
      }
      const nowKey = `${beat.attack} ${beat.mood} ${plight}`
      if (nowKey !== key) {
        if (plight === "slapped") {
          // Flat goes his nose, up goes his hat, and the moustache is blown aside.
          springs.nose.set(0.55)
          springs.hop.kick(-26)
          springs.tilt.kick(0.05)
          springs.curls.kick(0.3)
        } else if (beat.mood === "strike") {
          springs.hop.kick(-9)
        } else if (beat.mood === "windup") {
          // He starts.
          springs.hop.kick(-4)
          springs.leftBrow.kick(-8)
          springs.rightBrow.kick(-8)
        }
        if (beat.attack === "leans" && beat.mood === "strike") {
          springs.tilt.kick(-tall.lean * 0.06)
        }
        key = nowKey
      }
      swells = mix(swells, tall.left[6] <= 0 ? 1 : 0, 0.1)
      now = read()
    },
    draw(moment: HeadMoment, alpha: number, flashes: readonly boolean[]) {
      const mien = Object.fromEntries(
        NAMES.map((name) => [name, mix(was[name], now[name], alpha)]),
      ) as Record<keyof Mien, number>
      const { tall, time } = moment
      eyes.forEach((one, i) => one.draw(mien, moment, flashes[i]))
      const breath = Math.sin(time * 0.045) * 0.006
      hatView.scale.set(HALF_SIZE * (1 + breath), HALF_SIZE * (1 - breath))
      hatView.position.y =
        SHOULDERS + BRIM * HALF_SIZE + Math.max(-44, Math.min(6, mien.hop))
      hatView.rotation = mien.tilt
      whiskers.forEach((one, i) => {
        const side = i ? 1 : -1
        one.position.set(MIDDLE + side * 20, SHOULDERS - 200 - mien.lifts)
        // They hang down, however he leans.
        one.rotation = -side * mien.curls - tall.lean * 0.3
      })
      const mouth = Math.max(0, mien.mouth)
      inside.visible = mouth > 0.02
      inside.scale.set(HALF_SIZE, (MOUTH_TALL / 92) * mouth)
      teeth.visible = mien.teeth > 0.1
      // They come down as his mouth shuts.
      teeth.y = LIP_Y - 30 - Math.max(0, MOUTH_TALL - 30) * mouth
      teeth.alpha = Math.min(1, mien.teeth * 1.5)
      const out = Math.max(0, mien.tongue)
      licks.visible = out > 0.04
      licks.position.set(MIDDLE + 118, LIP_Y + 16)
      licks.rotation = -0.3 + Math.sin(time * 0.11) * 0.14 * out
      licks.scale.set(0.9, out * 0.72)
      const isHit = flashes[2]
      const size = HALF_SIZE * (1 + swells * 0.16 + (isHit ? 0.12 : 0))
      knobs.view.position.set(at.x, at.y + mien.sniffs)
      knobs.view.scale.set(size * (1 + mien.nose), size * (1 - mien.nose))
      knobs.view.rotation =
        Math.sin(time * 0.8) * (isHit ? 0.14 : 0) + mien.curls * 0.1
      knobs.flash(isHit)
    },
  }
}
