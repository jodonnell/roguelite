import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"

/*
 * What a slipsmith does to the others. Oiled, a foe hardly rests. But when the oil
 * wears off it slips, and lies there for as long as after any strike.
 */

export const OIL_STEPS = 460
/** So many steps of its rest go by in one, and of the time between two attacks. */
const HURRY = 3

const isSmithHere = (run: Run) =>
  run.rooms[run.at].foes.some(({ kind }) => kind === "slipsmith")

/** One more step of being oiled. */
export const stepOil = (foe: Foe, run: Run) => {
  if (foe.oilSteps === 0) return
  // Nobody is left who tops it up.
  foe.oilSteps = isSmithHere(run) ? foe.oilSteps - 1 : 0
  if (foe.oilSteps > 0) {
    if (foe.mood === "idle" || foe.mood === "rest") foe.moodSteps += HURRY - 1
    return
  }
  setMood(foe, "rest")
  foe.vx = 0
  run.events.push({ type: "slip", x: foe.x, y: foe.y })
}
