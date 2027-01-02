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
export const PLUMP: Size = { width: 230, height: 180 }
/** Stretched out to fly through the room. */
const SLEEK: Size = { width: 250, height: 108 }
const SPREAD: Size = { width: 330, height: 84 }
/** With hardly any down left in her. */
const BURSTING: Size = { width: 170, height: 130 }

const FLAT: Size = { width: 300, height: 84 }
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

/** Stretched out, she carries her head before her, and else over her too. */
const LOW_HEAD = { ahead: 40, above: 24 }
/** Flat on the floor, all that is left of her is her head. */
const FLAT_HEAD = { ahead: 36, above: 60 }
const HIGH_HEAD = { ahead: 55, above: 40 }
/** As she pecks, and while her beak is stuck in the floor, it is down there. */
const PECKING_HEAD = { ahead: 78, above: -70 }
const PECKS_AFTER = 4
const HEAD_SIZE = 110

/** Her head, which is large. It can be hit as all of her can. */
export const headOf = (foe: Foe): readonly Part[] => {
  if (isTangled(foe)) return []
  const { mood, moodSteps, attack, x, y, width, height, facing } = foe
  const { striking, resting } = SIZES[attack] ?? {}
  const isLow = mood === "strike" && striking
  const isFlat = mood === "rest" && resting
  // Her head has to get down there first.
  const isPecking =
    attack === "peck" &&
    (mood === "rest" || (mood === "strike" && moodSteps >= PECKS_AFTER))
  const { ahead, above } = isPecking
    ? PECKING_HEAD
    : isFlat
      ? FLAT_HEAD
      : isLow
        ? LOW_HEAD
        : HIGH_HEAD
  const front = x + facing * (width / 2 + ahead)
  const back = front - facing * HEAD_SIZE
  const top = y - height - above
  return [
    {
      box: {
        left: Math.min(front, back),
        right: Math.max(front, back),
        top,
        bottom: Math.min(y, top + HEAD_SIZE),
      },
      hurts: true,
    },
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

const SWOOP_FROM = 330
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

const LEAK_FROM = 290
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
