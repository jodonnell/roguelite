import type { Find } from "./find"
import {
  foesNear,
  hasJustWon,
  heroMiddle,
  hit,
  mightOf,
  setTally,
  tallyOf,
  tell,
} from "./harm"

/** First the next room is seen, then the cork comes out. */
const CORK_STEPS = 34
const BURST = 1.3

export const bottledSunset: Find = {
  name: "A Bottled Sunset",
  line: "Best drunk by evening. It says so, faintly, in orange.",
  does: "Bottles the light of a room you win, and lets it out on every foe of the next.",
  on: {
    foeFell(run) {
      if (hasJustWon(run)) setTally(run, "bottledSunset", 1)
    },
  },
  step(run) {
    const steps = tallyOf(run, "bottledSunset")
    const foes = foesNear(run, heroMiddle(run), Infinity)
    if (steps === 0 || foes.length === 0) return
    setTally(run, "bottledSunset", steps + 1)
    if (steps < CORK_STEPS) return
    setTally(run, "bottledSunset", 0)
    tell(run, "bottledSunset", heroMiddle(run), 900)
    for (const foe of foes) hit(run, foe, mightOf(run) * BURST, run.hero.x)
  },
  count: (run) => Math.min(1, tallyOf(run, "bottledSunset")),
}
