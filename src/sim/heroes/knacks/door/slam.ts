import type { Box } from "@/src/sim/body"
import { pressPan } from "@/src/sim/furniture/greatScales"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { slamBack } from "./back"
import { canCome, setOff } from "./come"
import { type Door, type DoorwardKnack, tell } from "./door"
import { wind } from "./wind"
import { flingHim, flingUp, hatchBox } from "./hatch"
import { lockUp } from "./keep"
import { kindOfDoor } from "./kind"
import { pullIn, SPIN_STEPS, spinDamage, spinsOn } from "./revolving"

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
const SETTLE_STEPS = 16
/** What it takes, as a part of what the door does. */
export const SLAM_DAMAGE = 1.6
const SLAM_PUSH = 1.3
const SPIN_PUSH = 0.3
export const slamBox = ({ x, y }: Pick<Door, "x" | "y">): Box => ({
  left: x - SLAM_REACH,
  right: x + SLAM_REACH,
  top: y - SLAM_HEIGHT,
  bottom: y,
})

/** One step of a door that he has called. */
export const stepSlam = (state: DoorwardKnack, run: Run, door: Door) => {
  const { slam } = door
  if (!slam) return
  const kind = kindOfDoor(run)
  slam.steps += 1
  let steps = slam.steps - CREAK_STEPS
  if (kind === "revolving" && steps >= 0) {
    if (steps === SPIN_STEPS && spinsOn(run, door)) {
      Object.assign(slam, { steps: CREAK_STEPS, struck: [] })
      slam.spins += 1
      steps = 0
    }
    if (slam.spins > 0 || steps < SPIN_STEPS) pullIn(run, door)
  }
  if (steps >= BANG_STEPS + SETTLE_STEPS) door.slam = null
  else if (steps >= BANG_STEPS && canCome(run)) setOff(run, door, slam.struck)
  if (steps < 0 || steps >= BANG_STEPS) return
  if (steps === 0) {
    // Who is behind it already isn't hit once more.
    slam.struck.push(...state.kept.map(({ foe }) => foe))
    tell(run, kind === "revolving" ? "spin" : "slam", 0.35, door)
    if (kind === "hatch") flingHim(state, run, door)
    pressPan(run, door)
  }
  const { foes } = run.rooms[run.at]
  const { struck } = slam
  const count = struck.length
  const isIn = kind === "revolving"
  const box = kind === "hatch" ? hatchBox(door) : slamBox(door)
  slamBack(run, box)
  const part = isIn ? spinDamage(run) : SLAM_DAMAGE
  const push = isIn ? SPIN_PUSH : SLAM_PUSH
  hitIn(run, box, () => run.stats.doorDamage * part, {
    kind: "knack",
    struck,
    wayTo: ({ x }) => (x < door.x === isIn ? 1 : -1),
    pushTo: () => push * run.stats.push,
  })
  const hit = struck.slice(count)
  if (!foes.some(({ id }) => hit.includes(id))) return
  // It goes round twice as often as a door is slammed.
  if (slam.spins % 2 === 0) wind(run, door)
  if (kind === "hatch") flingUp(state, run, hit)
  if (kind === "keeping") lockUp(state, run, door, hit)
}
