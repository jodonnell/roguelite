import { CELL, cellAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Door, tell } from "./door"

/*
 * A door often stands where nobody comes by any more. Whoever dashes into it from
 * outside shoves it along before him.
 */

const SHOVED = 21
const SLOWER = 0.88
const LEAST = 1.5
/** As near as this he has his shoulder to it. */
const TOUCHES = 24
const LEVEL = 60
/** As much of the door as has to fit. */
const HALF = 34
const HIGH = 100

/** Whether it can stand there as it does here: not in a wall, and not over an edge. */
const canStand = (run: Run, { x, y }: Door, to: number): boolean => {
  const { grid } = run.rooms[run.at]
  const at = (aside: number, up: number) =>
    cellAt(grid, Math.floor(aside / CELL), Math.floor((y - up) / CELL))
  const isFloor = (aside: number) => at(aside, -2) !== "empty"
  const way = Math.sign(to - x)
  const hasRoom = [2, HIGH / 2, HIGH].every(
    (up) => at(to + way * HALF, up) === "empty",
  )
  // One that hangs in the air has no floor to lose.
  return hasRoom && (!isFloor(x) || isFloor(to))
}

export const stepShove = (run: Run, door: Door) => {
  const { hero } = run
  const before = (door.x - hero.wasX) * hero.facing
  const after = (door.x - hero.x) * hero.facing
  const isMet = before > TOUCHES && after <= TOUCHES
  if (hero.move === "dash" && isMet && Math.abs(hero.y - door.y) < LEVEL) {
    door.shove = hero.facing * SHOVED
    tell(run, "shove", 0.05, door)
  }
  if (door.shove === 0) return
  const to = door.x + door.shove
  if (canStand(run, door, to)) door.x = to
  else door.shove = 0
  door.shove *= SLOWER
  if (Math.abs(door.shove) < LEAST) door.shove = 0
}
