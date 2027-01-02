import { cosOf } from "@/src/sim/angles"
import { CELL, type Grid } from "@/src/sim/grid"
import { isTangled } from "./eiderdowagerFalls"
import type { Foe, Part } from "./foe"

/*
 * Where the eiderdowager can be, and the ways that she takes through the air. A
 * way is known before she takes it: she sews it into the room as a warning.
 */

type Place = Readonly<{ x: number; y: number }>
type Size = Readonly<{ width: number; height: number }>

/** The open air of a room, from wall to wall. */
export type Air = Readonly<{
  left: number
  right: number
  middle: number
  top: number
  floor: number
}>

export const airOf = (grid: Grid): Air => {
  const columns = grid[0].length
  const column = Math.floor(columns / 2)
  let row = grid.length - 1
  while (row > 1 && grid[row][column] === "solid") row -= 1
  return {
    left: CELL,
    right: (columns - 1) * CELL,
    middle: (columns * CELL) / 2,
    top: CELL,
    floor: (row + 1) * CELL,
  }
}

/** Puffed up, as she is most of the time. */
export const PLUMP: Size = { width: 262, height: 200 }
/** Stretched out to fly through the room. */
const SLEEK: Size = { width: 254, height: 108 }
const SPREAD: Size = { width: 340, height: 88 }
/** With hardly any down left in her. */
const BURSTING: Size = { width: 170, height: 130 }

const FLAT: Size = { width: 316, height: 88 }
/** In a sheet, with all that she has drawn in. */
const BUNDLE: Size = { width: 210, height: 150 }

/** How large she is in each attack. In a rest she lies as flat as `resting`. */
export const SIZES: Readonly<
  Record<string, Readonly<{ striking?: Size; resting?: Size }>>
> = {
  swoop: { striking: SLEEK },
  recoil: { striking: SLEEK },
  tuck: { striking: SPREAD, resting: SPREAD },
  flop: { striking: SPREAD, resting: SPREAD },
  leak: { striking: BURSTING, resting: FLAT },
  tangled: { resting: BUNDLE },
  batted: { resting: FLAT },
  unstrung: { resting: FLAT },
  beaten: { resting: FLAT },
}

/** A part of her: how far it gets ahead of her, behind her, and from top to bottom. */
type Reach = readonly [
  ahead: number,
  behind: number,
  top: number,
  bottom: number,
]
type Held = Readonly<{
  head: Reach
  /** Whatever else of her is about: it can be hit, but hits nobody. */
  wings?: Reach
}>

const STANDS: Held = { head: [170, -45, 345, 195], wings: [60, 158, 205, 90] }
const LIES: Held = { head: [300, -180, 155, 0], wings: [0, 235, 115, 10] }

/** Where her head and her wings are, as she is drawn, if they aren't as she stands. */
const HELD: Readonly<Record<string, Held>> = {
  "idle wake": { head: [208, -60, 345, 0], wings: [60, 194, 205, 0] },
  "idle seam": { head: [170, -45, 362, 195], wings: [60, 158, 205, 90] },
  "windup swoop": { head: [156, -10, 375, 225], wings: [180, 185, 405, 200] },
  "strike swoop": { head: [184, -74, 134, 30], wings: [205, 215, 205, 20] },
  "rest swoop": { head: [210, -80, 306, 110], wings: [0, 222, 215, 10] },
  "windup recoil": { head: [235, -110, 275, 110], wings: [0, 195, 240, 90] },
  "strike recoil": { head: [190, -80, 140, 40], wings: [225, 200, 165, 20] },
  "rest recoil": { head: [185, -60, 260, 120] },
  "windup tuck": { head: [275, -155, 225, 20], wings: [215, 258, 255, 70] },
  "strike tuck": { head: [226, -116, 150, 20], wings: [250, 240, 230, 15] },
  "windup pillows": { head: [230, -100, 345, 165], wings: [200, 170, 160, 30] },
  "strike pillows": { head: [200, -90, 270, 150], wings: [225, 165, 300, 10] },
  "rest pillows": { head: [230, -105, 245, 65], wings: [90, 145, 260, 100] },
  "windup peck": { head: [115, 5, 285, 130], wings: [230, 170, 220, 40] },
  "strike peck": { head: [198, -88, 134, 16], wings: [209, 172, 245, 10] },
  "rest peck": { head: [215, -99, 180, 0], wings: [0, 160, 290, 90] },
  "windup honk": { head: [226, -45, 376, 100], wings: [60, 185, 290, 90] },
  "strike honk": { head: [200, -90, 250, 110], wings: [270, 190, 355, 60] },
  "rest honk": { head: [240, -90, 265, 60], wings: [0, 180, 200, 20] },
  "windup leak": { head: [120, 0, 395, 265], wings: [165, 165, 260, 80] },
  "strike leak": { head: [160, -50, 154, 15], wings: [215, 190, 230, 15] },
  "rest worn": { head: [285, -120, 325, 130], wings: [130, 236, 230, 20] },
  "rest stuffed": { head: [130, 0, 400, 260], wings: [150, 150, 250, 60] },
}
/** These end as others do. */
const AS: Readonly<Record<string, string>> = { flop: "tuck" }
const IN_ALL_HER_LENGTH = [
  "tuck",
  "flop",
  "unstrung",
  "beaten",
  "batted",
  "leak",
]

const heldIn = (mood: string, attack: string): Held => {
  const held = HELD[`${mood} ${AS[attack] ?? attack}`]
  if (held) return held
  return mood === "rest" && IN_ALL_HER_LENGTH.includes(attack) ? LIES : STANDS
}

/** What she comes from in each mood, and how long her limbs take to get out of it. */
const CAME_FROM: Readonly<Record<string, readonly [string, number]>> = {
  idle: ["rest", 32],
  windup: ["idle", 30],
  strike: ["windup", 7],
  rest: ["strike", 16],
}
/** So long before the end of a rest she gets up again. */
const GETS_UP = 24
const PECKS_AFTER = 4

/** Her head, which is large, and her wings. Both can be hit as all of her can. */
export const headOf = (foe: Foe, restSteps = 999): readonly Part[] => {
  if (isTangled(foe)) return []
  const { mood, moodSteps, attack, x, y, facing } = foe
  const boxFor = ([ahead, behind, top, bottom]: Reach) => {
    const [front, back] = [x + facing * ahead, x - facing * behind]
    return {
      left: Math.min(front, back),
      right: Math.max(front, back),
      top: y - top,
      bottom: y - bottom,
    }
  }
  const { head, wings } = heldIn(mood, attack)
  const [before, steps] = CAME_FROM[mood]
  const others = [
    ...(moodSteps < steps ? [heldIn(before, attack)] : []),
    ...(mood === "rest" && moodSteps > restSteps - GETS_UP ? [STANDS] : []),
  ]
  // As she pecks, her head has to get down there first.
  const isThere =
    attack !== "peck" || mood !== "strike" || moodSteps >= PECKS_AFTER
  const harmless = [
    wings,
    ...others.flatMap((other) => [other.head, other.wings]),
  ].filter((reach) => reach !== undefined)
  return [
    { box: boxFor(head), hurts: isThere },
    ...harmless.map((reach) => ({ box: boxFor(reach), hurts: false })),
  ]
}

/** So far from the walls she turns round. */
const ASIDE = 190

export const sideOf = ({ left, right }: Air, way: number) =>
  way > 0 ? left + ASIDE : right - ASIDE

type Course = Readonly<{
  /** Her place after so many pixels of her way. */
  at: (gone: number) => Place
  length: number
  speed: number
}>

const SWOOP_FROM = 215
/** She sets out so far from the hero, where both of them are seen, and ends so far behind. */
const SWOOPS_AWAY = 620
const SWOOPS_ON = 400
/** She is down so far ahead of the hero, but not sooner than she can be. */
const LEVELS_OUT = 280
const LEAST_DIVE = 340

/** So far off to that side of a place as the walls let her. */
export const asideOf = (air: Air, x: number, way: number, far: number) =>
  Math.max(sideOf(air, 1), Math.min(sideOf(air, -1), x + way * far))

/** Down to where the hero stood, and some way on. */
const swoop = ({ facing, aimX, aimY }: Foe, air: Air): Course => {
  const from = asideOf(air, aimX, -facing, SWOOPS_AWAY)
  const to = asideOf(air, aimX, facing, SWOOPS_ON)
  const length = Math.max(LEAST_DIVE, (to - from) * facing)
  const dive = Math.max(LEAST_DIVE, (aimX - from) * facing - LEVELS_OUT)
  return {
    length,
    speed: 17,
    at(gone) {
      const part = Math.min(1, gone / dive)
      const high = (1 + cosOf(Math.PI * part)) / 2
      const top = air.floor - SWOOP_FROM
      return { x: from + facing * gone, y: aimY + (top - aimY) * high }
    },
  }
}

const LEAK_FROM = 205
/** So far from the hero she lets go of herself. */
export const LEAKS_AWAY = 560

/** A way straight on that is thrown back by walls, from `least` to `most`. */
const fold = (value: number, least: number, most: number) => {
  const span = most - least
  if (span <= 0) return least
  const along = (((value - least) % (span * 2)) + span * 2) % (span * 2)
  return least + (along > span ? span * 2 - along : along)
}

/** This way and that, from wall to floor to wall, as a balloon that is let go. */
const leak = ({ homeX, aimX, aimY }: Foe, air: Air): Course => {
  const from = { x: homeX, y: air.floor - LEAK_FROM }
  const half = BURSTING.width / 2
  return {
    length: 1900,
    speed: 19,
    at: (gone) => ({
      x: fold(from.x + aimX * gone, air.left + half, air.right - half),
      y: fold(from.y + aimY * gone, air.top + BURSTING.height, air.floor),
    }),
  }
}

/** Back to the wall behind where she set out, as high as she is, and faster. */
const recoil = (foe: Foe, air: Air): Course => {
  const { facing, aimY } = foe
  const dive = swoop(foe, air)
  const from = dive.at(dive.length).x
  const half = SLEEK.width / 2
  const to = facing > 0 ? air.left + half : air.right - half
  return {
    length: Math.abs(to - from),
    speed: 28,
    at: (gone) => ({ x: from - facing * gone, y: aimY }),
  }
}

const COURSES: Readonly<Record<string, (foe: Foe, air: Air) => Course>> = {
  swoop,
  leak,
  recoil,
}

/** The way she takes in the attack that she is in, if she takes one. */
export const courseOf = (foe: Foe, air: Air): Course | null =>
  COURSES[foe.attack]?.(foe, air) ?? null
