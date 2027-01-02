import type { Run } from "@/src/sim/state"
import { type Door, tell } from "./door"

/** All that comes this soon after a turn belongs to the same blow. */
const TURN_REST = 9
export const MOST_TURNS = 3

/** Each blow that lands winds it up, but only once. */
export const wind = (run: Run, door: Door) => {
  if (door.turns === MOST_TURNS || door.turnRest > 0) return
  door.turns += 1
  door.turnRest = TURN_REST
  tell(run, `turn ${door.turns}`, 0, door)
}
