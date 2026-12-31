import type { Run } from "@/src/sim/state"
import { ignite } from "./burn"
import type { Find } from "./find"
import {
  foesNear,
  heroMiddle,
  mightOf,
  nip,
  putThing,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** First the room is seen, then the cork comes out. */
const CORK_STEPS = 34
const BURST = 0.5
/** For how long the sun goes down, and lights whoever still comes. */
const EVENING_STEPS = 600
const HANGS = 230

const everybody = (run: Run) => foesNear(run, heroMiddle(run), Infinity)

/** Its tally counts to when the cork comes out, and stays there. */
export const bottledSunset: Find = {
  name: "A Bottled Sunset",
  line: "Best drunk by evening. It says so, faintly, in orange.",
  does: "Every enemy in a new room catches fire.",
  theme: "fire",
  enter: (run) => setTally(run, "bottledSunset", 0),
  step(run) {
    const steps = tallyOf(run, "bottledSunset")
    if (steps >= CORK_STEPS || everybody(run).length === 0) return
    setTally(run, "bottledSunset", steps + 1)
    if (steps + 1 < CORK_STEPS) return
    const { x, y } = heroMiddle(run)
    tell(run, "bottledSunset", { x, y }, 900)
    putThing(run, {
      find: "bottledSunset",
      x,
      y: y - HANGS,
      reach: HANGS,
      lasts: EVENING_STEPS,
    })
  },
  move(run, sun) {
    for (const foe of everybody(run)) {
      if (sun.struck.includes(foe.id) || foe.safeSteps > 0) continue
      sun.struck.push(foe.id)
      ignite(run, foe)
      nip(run, foe, mightOf(run) * BURST, run.hero.x)
    }
  },
}
