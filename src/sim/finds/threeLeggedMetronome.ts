import type { Find } from "./find"
import {
  foeOf,
  foesNear,
  forceOf,
  hit,
  isRested,
  rest,
  save,
  setTally,
  tallyOf,
  tell,
} from "./harm"

const BEATS = 3
/** All that the hero hits within so many steps is one beat. */
const BEAT_STEPS = 8
/** If its foe has fallen, the blow is for another one as near as this. */
const REACH = 340

export const threeLeggedMetronome: Find = {
  name: "The Three-Legged Metronome",
  line: "Tick, tock, and then something it won't discuss.",
  does: "Every third blow strikes once more, just as hard. What comes in quick succession is one blow.",
  on: {
    foeHit(run, { x, y, foe, damage }, isOwn) {
      const all = save(run, "threeLeggedMetronome", forceOf(run, foe, damage))
      if (isOwn) {
        if (!isRested(run, "threeLeggedMetronome")) return
        rest(run, "threeLeggedMetronome", BEAT_STEPS)
      }
      const beat = tallyOf(run, "threeLeggedMetronome") + 1
      setTally(run, "threeLeggedMetronome", beat % BEATS)
      if (beat < BEATS) return
      run.finds.saved.threeLeggedMetronome = 0
      const target = foeOf(run, foe) ?? foesNear(run, { x, y }, REACH)[0]
      if (!target) return
      const middle = { x: target.x, y: target.y - target.height / 2 }
      tell(run, "threeLeggedMetronome", middle, 90)
      hit(run, target, all / BEATS, run.hero.x)
    },
  },
  count: (run) => tallyOf(run, "threeLeggedMetronome"),
}
