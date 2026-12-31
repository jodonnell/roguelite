import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foeOf,
  foesNear,
  hasFind,
  heroMiddle,
  hit,
  isRested,
  rest,
  setTally,
  tallyOf,
  tell,
} from "./harm"
import { strikeLightning } from "./lightning"

/** From one tick to the next. */
export const BEAT_STEPS = 48
/** A blow may land a little before the tick, and rather later than that. */
const EARLY = 6
const LATE = 13
/** What is added to a blow on the beat, as a part of it. */
const MORE = 1.5
/** If its foe has fallen, the rest is for another one as near as this. */
const REACH = 340

/** Whether a blow lands on the beat now. */
export const isOnBeat = (run: Run): boolean => {
  const since = tallyOf(run, "threeLeggedMetronome") % BEAT_STEPS
  return since <= LATE || since >= BEAT_STEPS - EARLY
}

export const threeLeggedMetronome: Find = {
  name: "The Three-Legged Metronome",
  line: "Tick, tock, and then something it won't discuss.",
  does: "It ticks while there are foes. A blow that lands on the tick hits much more than twice as hard.",
  theme: "crits",
  step(run) {
    if (run.rooms[run.at].foes.length === 0) return
    // It counts to there and back.
    const beat = (tallyOf(run, "threeLeggedMetronome") + 1) % (BEAT_STEPS * 2)
    setTally(run, "threeLeggedMetronome", beat)
    if (beat % BEAT_STEPS === 0)
      tell(run, "threeLeggedMetronome", heroMiddle(run), 0)
  },
  on: {
    foeHit(run, { x, y, foe, damage }, isOwn) {
      if (!isOwn || !isOnBeat(run)) return
      // One blow for each tick, however fast the hero is.
      if (!isRested(run, "threeLeggedMetronome")) return
      rest(run, "threeLeggedMetronome", EARLY + LATE + 1)
      const target = foeOf(run, foe) ?? foesNear(run, { x, y }, REACH)[0]
      if (!target) return
      const middle = { x: target.x, y: target.y - target.height / 2 }
      tell(run, "threeLeggedMetronome", middle, 110)
      hit(run, target, damage * MORE, run.hero.x)
      if (!hasFind(run, "sockThunder")) return
      for (const one of foesNear(run, middle, REACH).slice(0, 2)) {
        strikeLightning(run, one)
      }
    },
  },
}
