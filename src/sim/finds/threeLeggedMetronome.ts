import type { Find } from "./find"
import { foeOf, foesNear, hit, setTally, tallyOf, tell } from "./harm"

const BEATS = 3
/** How much of the third hit comes on top of it. */
const EXTRA = 1.5
/** If its foe has fallen, the blow is for another one as near as this. */
const REACH = 340

export const threeLeggedMetronome: Find = {
  name: "The Three-Legged Metronome",
  line: "Tick, tock, and then something it won't discuss.",
  does: "Every third hit strikes once more, and more than twice as hard in all.",
  on: {
    foeHit(run, { x, y, foe, damage }) {
      const beat = tallyOf(run, "threeLeggedMetronome") + 1
      setTally(run, "threeLeggedMetronome", beat % BEATS)
      if (beat < BEATS) return
      const target = foeOf(run, foe) ?? foesNear(run, { x, y }, REACH)[0]
      if (!target) return
      const middle = { x: target.x, y: target.y - target.height / 2 }
      tell(run, "threeLeggedMetronome", middle, 90)
      hit(run, target, damage * EXTRA, run.hero.x)
    },
  },
  count: (run) => tallyOf(run, "threeLeggedMetronome"),
}
