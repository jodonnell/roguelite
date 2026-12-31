import {
  type Body,
  boxOf,
  createBody,
  holdStill,
  overlaps,
} from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { floorUnder } from "./ground"
import type { TrinketName } from "./index"

/** Loot that a hit has knocked out of the collar. It is there for a moment. */
export type Spilled = Body & { trinket: TrinketName; age: number }

export const SPILL_STEPS = 170
const SIZE = 36
const GRAVITY = 0.8
const UP = 13
const APART = 3.4
/** It flies out of reach first, so that it is seen to be lost. */
const FREE_AFTER = 24

export const spill = (run: Run, loot: readonly TrinketName[]): Spilled[] => {
  const { x, y, height } = run.hero
  return loot.map((trinket, i) => ({
    ...createBody(x, y - height / 2, SIZE, SIZE),
    vx: (i - (loot.length - 1) / 2) * APART,
    vy: -UP - i,
    trinket,
    age: 0,
  }))
}

/** One step of it, up and down to the floor. Tells whether it is still whole. */
export const stepSpilled = (run: Run, one: Spilled): boolean => {
  holdStill(one)
  one.age += 1
  if (one.age >= SPILL_STEPS) return false
  if (one.age > 1 && one.vy === 0) return true
  one.vy += GRAVITY
  const floor = floorUnder(run, { x: one.x + one.vx, y: one.y - SIZE / 2 })
  // Over a pit or into a wall it falls straight down.
  if (floor === null) one.vx = 0
  else one.x += one.vx
  one.y += one.vy
  if (floor !== null && one.vy > 0 && one.y >= floor) {
    one.y = floor
    one.vx = 0
    one.vy = 0
  }
  return true
}

export const isAtHand = ({ hero }: Run, one: Spilled): boolean =>
  one.age > FREE_AFTER && overlaps(boxOf(hero), boxOf(one))
