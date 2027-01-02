import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { clamp, smooth } from "@/src/sim/between"
import type { Foe } from "./foe"

/*
 * How the Circumspect holds its two legs at every moment: the rules hit with them, and
 * the drawing shows just that. Angles are as the legs hang: 0 is straight down, and more
 * turns the foot back, up, over its head and down again before it.
 */

/** From the hinge to the end of either leg. */
export const LEG = 256
/** How far each leg is off straight down while it stands, and so how far its feet are off. */
const STANCE = 0.24
export const FOOT = LEG * sinOf(STANCE)

/** What it has measured. It is never changed in place. */
export type Span = Readonly<{
  /** So far before its needle the pencil comes down. */
  far: number
  /** How much room there is for its leg: up to where, and how far behind it and ahead. */
  roof: number
  back: number
  ahead: number
  /** In which step of its mood it began to stride, or to turn around. */
  strides: number | null
  turns: number | null
}>

/** One stride: the pencil feels its way, and the rest of it comes after. */
export const STRIDE_STEPS = 40
export const STRIDE = 112
export const TURN_STEPS = 14

/** In the wind-up it starts, takes measure, lifts its leg up behind it, and cocks it. */
export const STARTS = 9
export const TAPS = 33
export const LIFTS = 39
export const RAISED = 57
export const WINDUP_STEPS = 78
/** So long before it lets go, always, it pulls its leg back a last time. */
export const LAST_SIGN = 12
export const COCKS = WINDUP_STEPS - LAST_SIGN

/** Over its head and down in so many steps, and then the point is in the floor. */
export const SWING_STEPS = 11
export const STRIKE_STEPS = SWING_STEPS + 3
/** So long it is stuck, and so long it takes to pull itself together. */
export const STUCK_STEPS = 68
export const REST_STEPS = STUCK_STEPS + 34
/** When it pulls at its leg. */
export const TUGS = [24, 38, 52] as const

const part = (from: number, to: number, at: number) =>
  clamp((at - from) / (to - from), 0, 1)
const softly = (from: number, to: number, at: number) =>
  smooth(part(from, to, at))
const mix = (from: number, to: number, by: number) => from + (to - from) * by
/** A little too far, and back. */
const over = (by: number) => 1 + 2.7 * (by - 1) ** 3 + 1.7 * (by - 1) ** 2

/** Up and down again. */
const hop = (by: number) => 4 * by * (1 - by)

/** How it stands on its needle, and how its pencil hangs. */
export type Legs = Readonly<{
  /** Where its needle is, ahead of its own middle, and how high off the floor. */
  foot: number
  lift: number
  /** How far it leans ahead on its needle, and how its other leg is turned. */
  stand: number
  leg: number
  /** How long that one is seen to be: less where there is no room for it. */
  long: number
}>

const STANDS: Legs = {
  foot: -FOOT,
  lift: 0,
  stand: STANCE,
  leg: -STANCE,
  long: 1,
}

/** How far each leg is turned when its feet are so far apart. */
const spreadOf = (far: number) => {
  const half = clamp(far / (2 * LEG), 0, 0.97)
  return atan2Of(half, Math.sqrt(1 - half * half))
}

/** Both feet where they should be: the hinge is as far from either. */
const onFeet = (
  needle: readonly [number, number],
  pencil: readonly [number, number],
): Legs => {
  const [x, up] = needle
  const wide = Math.max(1, pencil[0] - x)
  const higher = pencil[1] - up
  const half = Math.hypot(wide, higher) / 2
  const tall = Math.sqrt(Math.max(1, LEG * LEG - half * half))
  const hingeX = wide / 2 - (higher / (2 * half)) * tall
  const hingeUp = higher / 2 + (wide / (2 * half)) * tall
  return {
    foot: x,
    lift: up,
    stand: atan2Of(hingeX, hingeUp),
    leg: atan2Of(hingeX - wide, hingeUp - higher),
    long: 1,
  }
}

/** How far its body has got in a stride, from 0 to 1. */
export const stridden = (by: number) => softly(0.24, 0.94, by)

/** So far is its stride, from 0 to 1, or null if it stands. */
export const strideOf = ({ mood, moodSteps, span }: Foe): number | null => {
  if (mood !== "idle" || !span || span.strides === null) return null
  const by = (moodSteps - span.strides) / STRIDE_STEPS
  return by >= 0 && by < 1 ? by : null
}

/** The pencil feels for the floor and taps on it. Only then the rest of it dares to come. */
const striding = (by: number): Legs => {
  const gone = stridden(by) * STRIDE
  const reach = part(0.02, 0.36, by)
  const taps = by > 0.36 && by < 0.56 ? hop(((by - 0.36) * 10) % 1) * 11 : 0
  const comes = part(0.58, 0.96, by)
  return onFeet(
    [smooth(comes) * STRIDE - gone - FOOT, hop(comes) * 22],
    [smooth(reach) * STRIDE - gone + FOOT, hop(reach) * 34 + taps],
  )
}

/** As it waits, it checks the floor before it: nobody can say that it didn't. */
const FIDGETS = { every: 170, from: 62, steps: 64 }
const fidgeting = (by: number): Legs => {
  const out = softly(0, 0.28, by) - softly(0.74, 1, by)
  const taps = by > 0.3 && by < 0.72 ? hop(((by - 0.3) * 7.15) % 1) * 15 : 0
  const up = by < 0.28 || by > 0.74 ? hop(out) * 24 : taps
  return onFeet([-FOOT, 0], [FOOT + out * 84, up])
}

/** Its leg goes up behind it, and is cocked: steeper by a wall, and flatter under a roof. */
const RAISES = 1.9
const COCKED_BACK = 2.56
const YANKS = 0.3
const raisedIn = ({ roof, back }: Span): readonly [number, number] => {
  const aside = clamp((back + LEG * 0.1) / LEG, 0.1, 1)
  const steep = atan2Of(aside, -Math.sqrt(1 - aside * aside))
  if (steep > RAISES) return [steep, Math.max(steep, COCKED_BACK)]
  const over = clamp((roof - LEG) / LEG, 0, 1)
  const highest = atan2Of(Math.sqrt(1 - over * over), -over)
  const cocked = Math.min(COCKED_BACK, highest)
  return [Math.min(RAISES, cocked - YANKS), cocked]
}

/** It taps right before the toes of whoever stands there, and not on them. */
const SHORT = 44

/** Where its leg is as it takes aim, and how it stands by then. */
const windingUp = (at: number, span: Span): readonly [number, number] => {
  if (at <= STARTS) {
    const by = over(part(0, STARTS - 2, at))
    return [mix(STANCE, 0.05, by), mix(-STANCE, -0.05, by)]
  }
  if (at <= LIFTS) {
    const by = over(part(STARTS + 3, TAPS - 8, at))
    const wide = mix(0.05, spreadOf(span.far - SHORT), by)
    // It makes sure of the place, with one tap.
    return [wide, -wide - hop(part(TAPS - 9, TAPS, at)) * 0.17]
  }
  const [raised, cocked] = raisedIn(span)
  const up = softly(LIFTS, RAISED, at)
  const wide = spreadOf(span.far - SHORT)
  const strains = part(RAISED, COCKS, at)
  const cocks = over(part(COCKS, COCKS + 8, at))
  return [
    mix(wide, 0.16, softly(LIFTS, RAISED - 5, at)) -
      strains * 0.04 -
      cocks * 0.28,
    mix(mix(-wide, raised, up) + strains * 0.14, cocked, cocks),
  ]
}

/** How it leans by then. */
const LEANS = 0.16 - 0.04 - 0.28

/** It lets go slowly for a moment, and then all at once. */
const swung = (at: number) => part(0, SWING_STEPS, at) ** 1.8

const swinging = (at: number, span: Span): readonly [number, number] => {
  const wide = spreadOf(span.far)
  const by = swung(at)
  return [mix(LEANS, wide, by), mix(raisedIn(span)[1], 2 * Math.PI - wide, by)]
}

/** It lands too hard, and its legs slide apart. Then it pulls, three times, and harder each time. */
const stuck = (at: number, far: number): Legs => {
  const point = 2 * LEG * sinOf(spreadOf(far)) - FOOT
  const sinks = 0.15 * over(part(0, 10, at)) - 0.04 * softly(12, 26, at)
  const pulls = TUGS.reduce(
    (sum, tug, i) =>
      sum + sinOf(part(tug, tug + 11, at) * Math.PI) * (0.1 + i * 0.08),
    0,
  )
  const wide = Math.min(1.12, spreadOf(far) + sinks) - pulls
  return onFeet([point - 2 * LEG * sinOf(wide), 0], [point, 0])
}

const comingFree = (at: number, far: number): Legs => {
  const from = stuck(STUCK_STEPS, far)
  const point = 2 * LEG * sinOf(spreadOf(far)) - FOOT
  const flies = part(STUCK_STEPS, STUCK_STEPS + 15, at)
  const steps = part(STUCK_STEPS + 11, STUCK_STEPS + 24, at)
  return onFeet(
    [mix(from.foot, -FOOT, smooth(steps)), hop(steps) * 16],
    [mix(point, FOOT, smooth(flies)), hop(flies) * 96],
  )
}

/** As long as there is room for its leg, this way from its hinge. */
const longIn = ({ roof, back, ahead }: Span, stand: number, leg: number) => {
  const hingeX = LEG * sinOf(stand)
  const hingeUp = LEG * cosOf(stand)
  const side = -sinOf(leg) * LEG
  const up = -cosOf(leg) * LEG
  const aside = side < 0 ? back + hingeX : ahead - hingeX
  return clamp(
    Math.min(
      up > 1 ? (roof - hingeUp) / up : 1,
      Math.abs(side) > 1 ? aside / Math.abs(side) : 1,
    ),
    0.3,
    1,
  )
}

/** It is flung so hard that it gets longer. */
const FLINGS = 0.09

/** How it holds its legs, or held them in another step of its mood. */
export const legsOf = (foe: Foe, at = foe.moodSteps): Legs => {
  const { mood, span } = foe
  if (foe.isAsleep) return STANDS
  const stride = strideOf(foe)
  if (stride !== null) return striding(stride)
  if (span && mood === "rest") {
    return at <= STUCK_STEPS ? stuck(at, span.far) : comingFree(at, span.far)
  }
  const fidgets = (at % FIDGETS.every) - FIDGETS.from
  if (mood === "idle" && fidgets > 0 && fidgets < FIDGETS.steps) {
    return fidgeting(fidgets / FIDGETS.steps)
  }
  if (!span || mood === "idle") {
    return STANDS
  }
  const [stand, leg] =
    mood === "windup" ? windingUp(at, span) : swinging(at, span)
  const flung =
    mood === "strike" ? 1 + FLINGS * hop(part(3, SWING_STEPS, at)) : 1
  const long = longIn(span, stand, leg) * flung
  return { foot: -FOOT, lift: 0, stand, leg, long }
}

/** A place on a leg that is held so, in the room: 0 is the hinge, and 1 the point. */
export const placeOn = (
  { x, y, facing }: Pick<Foe, "x" | "y" | "facing">,
  { foot, lift, stand, leg, long }: Legs,
  along: number,
) => {
  const reach = LEG * along * long
  const ahead = foot + LEG * sinOf(stand) - sinOf(leg) * reach
  const up = lift + LEG * cosOf(stand) - cosOf(leg) * reach
  return { x: x + facing * ahead, y: y - up }
}
