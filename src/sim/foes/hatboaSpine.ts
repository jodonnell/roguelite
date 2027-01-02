import { clamp, smooth } from "@/src/sim/between"

/*
 * Where the boa is, from the rim of its box to the middle of its head. What it hits and
 * where it can be hit goes by this, and it is drawn along it too. All of it is told as
 * if it faced right, from the middle of its rim: ahead, and down.
 */

export type Spot = readonly [ahead: number, down: number]
/** Five places that it goes softly through, from the rim to its head. */
type Bend = readonly Spot[]

export const HEAD = 96
/** From the rim of its box to the end of its nose. */
export const LONGEST = 384
export const SPRING_SPEED = 46
/** From the middle of its rim to where its head lies when it is worn out. */
const LIES_AT = 214

/** It starts, and ducks. */
export const STARTS = 9
/** Then it is up, as high as it gets, to see who that was. */
export const UP_BY = 25
/** And then it has drawn back from whom it is after. */
export const BACK_BY = 44
/** So long before it springs it gathers itself once more. This is always the same. */
export const LAST_SIGN = 10
export const WINDUP_STEPS = 70
/** It falls down in so many steps, and is reeled in again in so many. */
export const DOWN_STEPS = 9
export const REEL_STEPS = 22
export const REST_STEPS = 112

const INSIDE: Bend = [
  [0, 58],
  [14, 52],
  [-14, 46],
  [10, 38],
  [0, 20],
]
const DUCKED: Bend = INSIDE.map(([x, y]) => [x, y + 12])
const UP: Bend = [
  [0, 40],
  [16, -20],
  [-8, -74],
  [6, -124],
  [16, -170],
]

const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part
const between = (from: Bend, to: Bend, part: number): Bend =>
  from.map(([x, y], i) => [mix(x, to[i][0], part), mix(y, to[i][1], part)])
/** How far it is from one moment to another, from 0 to 1. */
const since = (steps: number, from: number, to: number) =>
  clamp((steps - from) / (to - from), 0, 1)

/** Which way it is going to spring: both from 0 to 1, or a little behind itself. */
type Aim = Readonly<{ ahead: number; up: number }>

/**
 * Drawn back against the way that it is going to go: behind its box and high for one
 * that goes straight out, and lying in a heap on its box for one that goes up.
 */
const drawnBack = ({ ahead, up }: Aim): Bend => {
  const x = -88 * ahead
  const y = -152 + 84 * up
  const heaped = 46 * up
  return [
    [0, 30],
    [44, y * 0.24],
    [-heaped, y * 0.5],
    [x - 30 * ahead + heaped, y * 0.68],
    [x, y],
  ]
}

const inWindup = (steps: number, aim: Aim): Bend => {
  const back = drawnBack(aim)
  if (steps <= STARTS) {
    return between(INSIDE, DUCKED, smooth(since(steps, 0, STARTS)))
  }
  if (steps <= UP_BY) {
    return between(DUCKED, UP, 1 - (1 - since(steps, STARTS, UP_BY)) ** 3)
  }
  const drawn = between(UP, back, smooth(since(steps, UP_BY, BACK_BY)))
  // A little further all the time, and at last all at once.
  const strains = 0.05 * since(steps, BACK_BY, WINDUP_STEPS - LAST_SIGN)
  const gathers = since(
    steps,
    WINDUP_STEPS - LAST_SIGN,
    WINDUP_STEPS - LAST_SIGN + 4,
  )
  const further = strains + 0.11 * gathers
  return drawn.map(([x, y], i) => [
    x * (1 + further),
    y + (i / 4) * 16 * gathers,
  ])
}

const FAR = LONGEST - HEAD / 2
/** In so many steps it is all out. */
const OUT_STEPS = Math.ceil(LONGEST / SPRING_SPEED)

const inStrike = (steps: number, aim: Aim, from: Bend): Bend => {
  const part = Math.min(1, steps / OUT_STEPS)
  const end: Spot = [aim.ahead * FAR, -aim.up * FAR]
  // Over the top, and down onto the line.
  const over: Spot = [
    end[0] * 0.36 - aim.up * 40,
    end[1] * 0.36 - aim.ahead * 74,
  ]
  const [x, y] = [0, 1].map(
    (axis) =>
      (1 - part) ** 2 * from[4][axis] +
      2 * part * (1 - part) * over[axis] +
      part ** 2 * end[axis],
  )
  const straight = Math.min(1, part * 1.5)
  return [0, 1, 2, 3, 4].map((i) => {
    if (i === 4) return [x, y]
    const on = i / 4
    return [
      mix(from[i][0], x * on, straight),
      mix(from[i][1], y * on, straight),
    ]
  })
}

/** Hung out over the rim, with its chin on the floor, which is so far below that. */
const wornOut = (floor: number): Bend => [
  [0, 20],
  [62, -30],
  [112, floor * 0.34],
  [132, floor - 30],
  [LIES_AT, floor - HEAD / 2],
]

type Moment = Readonly<{
  mood: "inside" | "windup" | "strike" | "rest"
  steps: number
  aim: Aim
  /** How far below its rim the floor is. */
  floor: number
  /** It hangs from something, and has no room to rear. */
  isHung: boolean
}>

const bendOf = ({ mood, steps, aim, floor, isHung }: Moment): Bend => {
  const hung = between(INSIDE, drawnBack(aim), 0.25)
  switch (mood) {
    case "inside":
      return INSIDE
    case "windup":
      return isHung
        ? between(INSIDE, hung, since(steps, 0, 20))
        : inWindup(steps, aim)
    case "strike":
      return inStrike(steps, aim, isHung ? hung : inWindup(WINDUP_STEPS, aim))
    case "rest": {
      const worn = wornOut(floor)
      const left = REST_STEPS - steps
      if (left < REEL_STEPS) {
        const part = smooth(since(REEL_STEPS - left, 0, REEL_STEPS - 6))
        // Up, and in over the rim again.
        const over = 4 * part * (1 - part) * 120
        return between(worn, INSIDE, part).map(([x, y], i) => [
          x,
          y - (over * i) / 4,
        ])
      }
      const out = inStrike(OUT_STEPS, aim, worn)
      return between(out, worn, since(steps, 0, DOWN_STEPS) ** 1.7)
    }
  }
}

/** So many places along it, all the way from the rim to the middle of its head. */
export const spineAt = (moment: Moment, count: number): Spot[] => {
  const bend = bendOf(moment)
  const spots: Spot[] = []
  for (let i = 0; i < count; i += 1) {
    const way = (i / (count - 1)) * 4
    const from = Math.min(3, Math.floor(way))
    const t = way - from
    const [a, b, c, d] = [
      bend[Math.max(0, from - 1)],
      bend[from],
      bend[from + 1],
      bend[Math.min(4, from + 2)],
    ]
    // How much each of the four counts here: a curve through the two in the middle.
    const ofA = (-t + 2 * t * t - t * t * t) / 2
    const ofB = (2 - 5 * t * t + 3 * t * t * t) / 2
    const ofC = (t + 4 * t * t - 3 * t * t * t) / 2
    const ofD = (t * t * t - t * t) / 2
    spots.push([
      a[0] * ofA + b[0] * ofB + c[0] * ofC + d[0] * ofD,
      a[1] * ofA + b[1] * ofB + c[1] * ofC + d[1] * ofD,
    ])
  }
  return spots
}
