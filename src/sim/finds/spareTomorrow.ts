import type { Find } from "./find"
import {
  foesNear,
  heroMiddle,
  hit,
  mightOf,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** What it gets up with, as a part of its health. The candle-end burns with it. */
const WELL = 0.3
const SAFE_STEPS = 100
const REACH = 420

export const spareTomorrow: Find = {
  name: "A Spare Tomorrow",
  line: "Torn from the end of a calendar. Nobody will miss a Thursday.",
  does: "When you fall, you get up again and throw off those around you. Only once.",
  on: {
    heroHurt(run) {
      if (run.ending !== "fallen" || tallyOf(run, "spareTomorrow") > 0) return
      setTally(run, "spareTomorrow", 1)
      run.ending = null
      run.endingSteps = 0
      const { hero, stats } = run
      hero.health = Math.ceil(stats.health * WELL)
      hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
      const middle = heroMiddle(run)
      tell(run, "spareTomorrow", middle, REACH)
      for (const foe of foesNear(run, middle, REACH)) {
        hit(run, foe, mightOf(run), hero.x)
      }
    },
  },
  isSpent: (run) => tallyOf(run, "spareTomorrow") > 0,
}
