import type { Find } from "./find"
import { heroMiddle, tell } from "./harm"

export const threeLeggedMetronome: Find = {
  name: "The Three-Legged Metronome",
  line: "Tick, tock, and then something it won't discuss.",
  does: "One hit in three is a crit.",
  more: "A crit does double damage.",
  theme: "crits",
  step(run) {
    run.finds.crit.isOneInThree = true
  },
  on: {
    foeHit(run, { isCrit }) {
      if (isCrit) tell(run, "threeLeggedMetronome", heroMiddle(run), 0)
    },
  },
}
