import type { Run } from "@/src/sim/state"
import { stepGround } from "./ground"
import { hearPowers } from "./powers"

/** Lets the sets answer what has happened in this step, and foes leave pieces. */
export const stepGear = (run: Run) => {
  if (run.ending !== "fallen") hearPowers(run)
  stepGround(run)
}
