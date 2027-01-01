import { CELL, cellAt, type Grid, isSlope, slantAt } from "@/src/sim/grid"
import type { Lucky } from "./lucky"
import { CROUCH, type Hop, placeInLeap, type Spot } from "./ways"

/*
 * How the lucky one gets along its way: on its feet over floors and slopes, and in a
 * bow through the air, after it has crouched for it.
 */

/** In the air it can't be much faster or slower than usual. */
const LEAPS = [0.85, 1.3] as const

/** The ground under who walks from one place to the next. */
const groundAt = (grid: Grid, x: number, from: Spot, to: Spot): number => {
  const part = to.x === from.x ? 1 : (x - from.x) / (to.x - from.x)
  const between = from.y + (to.y - from.y) * part
  for (const aside of [0, -CELL / 2, CELL / 2]) {
    const y = between + aside
    const cell = cellAt(grid, Math.floor(x / CELL), Math.floor(y / CELL))
    const line = isSlope(cell) ? slantAt(grid, x, y) : null
    if (line !== null && Math.abs(line - between) < CELL / 2) return line
  }
  // Beyond the end of a slope it is flat.
  return from.y === to.y ? from.y : part < 0.5 ? from.y : to.y
}

const placeOn = (grid: Grid, from: Spot, hop: Hop, done: number): Spot => {
  if (!hop.isLeap) {
    const x = from.x + (hop.x - from.x) * Math.min(1, done / hop.steps)
    return { x, y: groundAt(grid, x, from, hop) }
  }
  const part = (done - CROUCH) / (hop.steps - CROUCH)
  return placeInLeap(from, hop, hop.rise, Math.max(0, Math.min(1, part)))
}

/** Whether it is in the air now, where nobody can stop. */
export const isInLeap = ({ path: [hop], done }: Lucky): boolean =>
  !!hop?.isLeap && done > CROUCH
/** Whether it is about to jump. */
export const isCrouching = ({ path: [hop], done }: Lucky): boolean =>
  !!hop?.isLeap && done > 0 && done <= CROUCH

/** Goes on along its way, so much faster than at a walk. Tells where it is then. */
export const goAlong = (
  lucky: Pick<Lucky, "path" | "from" | "done">,
  grid: Grid,
  pace: number,
): Spot => {
  const [hop] = lucky.path
  if (!hop) return lucky.from
  const [slow, fast] = LEAPS
  lucky.done += hop.isLeap ? Math.max(slow, Math.min(fast, pace)) : pace
  if (lucky.done < hop.steps) return placeOn(grid, lucky.from, hop, lucky.done)
  lucky.done -= hop.steps
  lucky.from = { x: hop.x, y: hop.y }
  lucky.path = lucky.path.slice(1)
  const next = lucky.path[0]
  if (!next) lucky.done = 0
  return next ? placeOn(grid, lucky.from, next, lucky.done) : lucky.from
}
