import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Shot, ShotLook } from "@/src/sim/shots"
import { burst, canCut, cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import { type Place, tell } from "./door"
import { kindOfDoor } from "./kind"

/*
 * It is a door: what is thrown at it stays outside, and so do noise and draughts, which
 * no blade stops. So he can stand behind it where others have to jump.
 */

const HALF = 42
const HEIGHT = 150
/** It stops little when it lies on the floor. */
const HATCH_HEIGHT = 16

const DRAUGHTS: readonly ShotLook[] = [
  "groan",
  "gust",
  "hoot",
  "squeal",
  "wave",
]

const isHatch = (run: Run) => kindOfDoor(run) === "hatch"

const doorBox = (run: Run, { x, y }: Readonly<Place>): Box => ({
  left: x - HALF,
  right: x + HALF,
  top: y - (isHatch(run) ? HATCH_HEIGHT : HEIGHT),
  bottom: y,
})

/** Whether the door, as it stands there, is the end of this. */
export const isKeptOut = (run: Run, door: Readonly<Place>, shot: Shot) => {
  const isDraught = DRAUGHTS.includes(shot.look) && !isHatch(run)
  if (shot.isFriendly || !(isDraught || canCut(shot))) return false
  return overlaps(doorBox(run, door), boxOf(shot))
}

export const keepOut = (run: Run, door: Readonly<Place>) => {
  const count = run.shots.length
  // First what a blade would only turn round.
  for (const shot of run.shots.filter((one) => isKeptOut(run, door, one))) {
    if (DRAUGHTS.includes(shot.look)) burst(run, shot)
  }
  cutShots(run, doorBox(run, door))
  if (run.shots.length < count) tell(run, "knock", 0, door)
}
