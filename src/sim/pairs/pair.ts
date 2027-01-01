import type { Foe, Mood } from "@/src/sim/foes/foe"
import { flyBy, setMood } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { CELL, ceilingAbove, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { PairName } from "./index"

/** What binds a foe to another while they do something together. */
export type Bond = {
  pair: PairName
  /** The number of the other. */
  mate: number
  isLead: boolean
  /** Which part of it they are at. */
  beat: number
}

type Team = Readonly<{ lead: Foe; mate: Foe }>

/**
 * Something that two foes do together and none does alone. The one that leads does
 * the thinking. Both can be hit meanwhile, and a blow that stops one ends it.
 */
export type Pair = Readonly<{
  name: string
  leads: readonly FoeName[]
  mates: readonly FoeName[]
  /** Whether they stand right for it. */
  fits: (team: Team, run: Run) => boolean
  /** What they do in a step. Tells whether it goes on. */
  act: (team: Team, run: Run, beat: number) => "on" | "next" | "done"
  /** What becomes of them if it is broken off. */
  breaks?: (team: Partial<Team>, run: Run) => void
}>

/** Both of them change their mood at once. */
export const bothTo = ({ lead, mate }: Team, mood: Mood) => {
  setMood(lead, mood)
  setMood(mate, mood)
}

/** Flies there, fast and straight. Tells whether it has arrived. */
export const flyThere = (
  foe: Foe,
  x: number,
  y: number,
  speed: number,
): boolean => {
  const [right, down] = [x - foe.x, y - foe.y]
  const distance = Math.hypot(right, down)
  if (distance <= speed) {
    foe.vx = right
    foe.vy = down
    return true
  }
  // The last of the way it slows down.
  flyBy(foe, right * 8, down * 8, Math.min(speed, 2 + distance / 9), 0.24)
  return false
}

/** So high over a place, and so near to it from the side, before one comes down to it. */
const OVER = 3.6 * CELL
const DOWN_WITHIN = 1.2 * CELL

/** The same, but over all heads, and down only at the end. */
export const swoopThere = (
  foe: Foe,
  { x, y }: Readonly<{ x: number; y: number }>,
  speed: number,
  grid: Grid,
): boolean => {
  const isNear = Math.abs(x - foe.x) < DOWN_WITHIN
  if (isNear) return flyThere(foe, x, y, speed)
  const highest = ceilingAbove(grid, foe.x, foe.y - foe.height) + foe.height
  flyThere(foe, x, Math.max(y - OVER, highest), speed)
  return false
}

/** A hero, and a good jump of it. */
const JUMPED_IN = 5.5 * CELL

/** Whether there is air all along the floor from one place to another, to jump in too. */
export const isOpen = (
  grid: Grid,
  y: number,
  from: number,
  to: number,
): boolean => {
  const [left, right] = [Math.min(from, to), Math.max(from, to)]
  for (let x = left; x <= right; x += CELL / 2) {
    if (ceilingAbove(grid, x, y - 1) > y - JUMPED_IN) return false
  }
  return true
}

/** Draws back a little before it sweeps, and comes down all of the way to that height. */
export const drawBack = (foe: Foe, y: number) => {
  foe.vx = -foe.facing
  foe.vy = (y - foe.y) / 7
}

/** What two did together has gone wrong: for so long it can do no harm. */
export const daze = (foe: Foe, steps: number) => {
  setMood(foe, "rest")
  foe.dazedSteps = steps
}
