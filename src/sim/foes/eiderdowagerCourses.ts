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
const NEEDLE: Size = { width: 200, height: 130 }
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
  hem: { striking: NEEDLE },
  tuck: { striking: SPREAD, resting: SPREAD },
  leak: { striking: BURSTING, resting: FLAT },
  tangled: { resting: BUNDLE },
  batted: { resting: FLAT },
  unstrung: { resting: FLAT },
}

/** Stretched out, she carries her head before her, and else over her too. */
const LOW_HEAD = { ahead: 40, above: 24 }
/** Flat on the floor, all that is left of her is her head. */
const FLAT_HEAD = { ahead: 36, above: 60 }
const HIGH_HEAD = { ahead: 55, above: 40 }
const HEAD_SIZE = 110

/** Her head, which is large. It can be hit as all of her can. */
export const headOf = (foe: Foe): readonly Part[] => {
  if (isTangled(foe)) return []
  const { mood, attack, x, y, width, height, facing } = foe
  const { striking, resting } = SIZES[attack] ?? {}
  const isLow = mood === "strike" && striking
  const isFlat = mood === "rest" && resting
  const { ahead, above } = isFlat ? FLAT_HEAD : isLow ? LOW_HEAD : HIGH_HEAD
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

const SWOOP_FROM = 430
/** She is down so far ahead of the hero, but not sooner than she can be. */
const LEVELS_OUT = 280
const LEAST_DIVE = 340

/** Down to where the hero stood, and straight on to the far wall. */
const swoop = ({ facing, aimX, aimY }: Foe, air: Air): Course => {
  const from = sideOf(air, facing)
  const length = air.right - air.left - ASIDE - SLEEK.width / 2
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

const HEM_HEIGHT = 390
export const HEM_LENGTH = 640

/** Up and down through the room as a needle goes, and down where the hero was. */
const hem = ({ facing, aimX }: Foe, air: Air): Course => {
  const from = sideOf(air, facing)
  return {
    length: air.right - air.left - ASIDE * 2,
    speed: 14,
    at(gone) {
      const x = from + facing * gone
      const turn = ((x - aimX) / HEM_LENGTH) * Math.PI * 2
      return { x, y: air.floor - (HEM_HEIGHT * (1 - cosOf(turn))) / 2 }
    },
  }
}

const LEAK_FROM = 290

/** A way straight on that is thrown back by walls, from `least` to `most`. */
const fold = (value: number, least: number, most: number) => {
  const span = most - least
  if (span <= 0) return least
  const along = (((value - least) % (span * 2)) + span * 2) % (span * 2)
  return least + (along > span ? span * 2 - along : along)
}

/** This way and that, from wall to floor to wall, as a balloon that is let go. */
const leak = ({ facing, aimX, aimY }: Foe, air: Air): Course => {
  const from = { x: sideOf(air, facing), y: air.floor - LEAK_FROM }
  const half = BURSTING.width / 2
  return {
    length: 2450,
    speed: 18,
    at: (gone) => ({
      x: fold(from.x + aimX * gone, air.left + half, air.right - half),
      y: fold(from.y + aimY * gone, air.top + BURSTING.height, air.floor),
    }),
  }
}

/** Straight down on whoever is under her. */
const tuck = ({ x, y }: Foe, { floor }: Air): Course => ({
  length: floor - y,
  speed: 0,
  at: (gone) => ({ x, y: y + gone }),
})

/** Back to the wall that she set out from, as high as she is, and faster. */
const recoil = ({ facing, aimY }: Foe, { left, right }: Air): Course => {
  const half = SLEEK.width / 2
  const from = facing > 0 ? right - half : left + half
  return {
    length: right - left - SLEEK.width,
    speed: 28,
    at: (gone) => ({ x: from - facing * gone, y: aimY }),
  }
}

const COURSES: Readonly<Record<string, (foe: Foe, air: Air) => Course>> = {
  swoop,
  hem,
  leak,
  tuck,
  recoil,
}

/** The way she takes in the attack that she is in, if she takes one. */
export const courseOf = (foe: Foe, air: Air): Course | null =>
  COURSES[foe.attack]?.(foe, air) ?? null
