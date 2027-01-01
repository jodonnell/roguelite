import type { Run } from "@/src/sim/state"
import { countOf, setNames, SOME, WHOLE } from "./index"
import { stepGround } from "./ground"
import { hearPowers } from "./powers"

/** What the ringer has on makes itself known as it sets out. */
const wake = (run: Run) => {
  const { hero, gear } = run
  for (const set of setNames) {
    const count = countOf(gear.worn, set)
    if (count < SOME) continue
    const { x, y } = hero
    run.events.push({
      type: "setWoke",
      x,
      y,
      set,
      count: count >= WHOLE ? WHOLE : SOME,
    })
  }
}

/** So long after a ringer has come in, its sets wake. */
const WAKES_AT = 40

/** Lets the sets answer what has happened in this step, and blueprints come down. */
export const stepGear = (run: Run) => {
  if (run.step === WAKES_AT) wake(run)
  if (run.ending !== "fallen") hearPowers(run)
  stepGround(run)
}
