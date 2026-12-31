import type { Box } from "@/src/sim/body"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { type Door, tell } from "./door"

/*
 * Without his door he has nothing to strike with. He turns his key in the air, and
 * wherever the door stands it creaks open, and bangs: whoever is near it, on either
 * side, has to be led there first.
 */

/** So far to each side the leaf of the door gets, and so high. */
export const SLAM_REACH = 145
const SLAM_HEIGHT = 150
/** So long it creaks, then it bangs, and then it has to swing to a stop. */
export const CREAK_STEPS = 15
export const BANG_STEPS = 5
const SETTLE_STEPS = 20
/** What it takes, as a part of what the door does. */
export const SLAM_DAMAGE = 0.8
const SLAM_PUSH = 1.3
/** All that comes this soon after a turn belongs to the same blow. */
const TURN_REST = 9
export const MOST_TURNS = 5

export const slamBox = ({ x, y }: Pick<Door, "x" | "y">): Box => ({
  left: x - SLAM_REACH,
  right: x + SLAM_REACH,
  top: y - SLAM_HEIGHT,
  bottom: y,
})

/** Each blow that lands winds it up, but only once. */
export const wind = (run: Run, door: Door) => {
  if (door.turns === MOST_TURNS || door.turnRest > 0) return
  door.turns += 1
  door.turnRest = TURN_REST
  tell(run, `turn ${door.turns}`, 0, door)
}

/** One step of a door that he has called. */
export const stepSlam = (run: Run, door: Door) => {
  const { slam } = door
  if (!slam) return
  slam.steps += 1
  const steps = slam.steps - CREAK_STEPS
  if (steps >= BANG_STEPS + SETTLE_STEPS) door.slam = null
  if (steps < 0 || steps >= BANG_STEPS) return
  if (steps === 0) tell(run, "slam", 0.2, door)
  const { foes } = run.rooms[run.at]
  const { struck } = slam
  const count = struck.length
  hitIn(run, slamBox(door), () => run.stats.doorDamage * SLAM_DAMAGE, {
    kind: "knack",
    struck,
    wayTo: ({ x }) => (x < door.x ? -1 : 1),
    pushTo: () => SLAM_PUSH * run.stats.push,
  })
  const hasHit = foes.some(({ id }) => struck.indexOf(id) >= count)
  if (hasHit) wind(run, door)
}
