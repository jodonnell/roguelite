import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { canCut, cutShots } from "@/src/sim/stepShots"
import type { ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { turnBack } from "@/src/sim/turnBack"
import { tell } from "./door"

/*
 * A door that is slammed just as something is thrown at it: back with it to whoever
 * that was. One has to call it a little before.
 */

const HARDER = 1.5
/** What becomes of these, they know best themselves. */
const ODD: readonly ShotLook[] = ["button", "chick", "pillow", "sprout"]

export const slamBack = (run: Run, box: Box) => {
  const met = run.shots.filter(
    (shot) => !shot.isFriendly && overlaps(box, boxOf(shot)),
  )
  if (met.length === 0) return
  for (const shot of met) {
    if (canCut(shot) && !ODD.includes(shot.look)) turnBack(run, shot, HARDER)
  }
  cutShots(run, box)
  for (const shot of met) {
    const isBack = shot.isFriendly && run.shots.includes(shot)
    if (isBack) tell(run, "return", 0.1, shot)
  }
}
