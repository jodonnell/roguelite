import { loseFind } from "./bag"
import type { Find } from "./find"
import { foesNear, heroMiddle, hit, mightOf, setTally, tell } from "./harm"

/** What it gets up with, as a part of its health. */
const WELL = 0.5
const SAFE_STEPS = 100
const REACH = 420
const BURST = 1.5

export const spareTomorrow: Find = {
  name: "A Spare Tomorrow",
  line: "Torn from the end of a calendar. Nobody will miss a Thursday.",
  does: "When you fall, it eats the find you took last, and you get up again. With none left to eat, it goes itself.",
  about: "wounds",
  on: {
    heroHurt(run) {
      if (run.ending !== "fallen") return
      run.ending = null
      run.endingSteps = 0
      const { hero, stats, finds, events } = run
      hero.health = Math.ceil(stats.health * WELL)
      hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
      const { x, y } = heroMiddle(run)
      tell(run, "spareTomorrow", { x, y }, REACH)
      // No wound of yesterday is still to come.
      if (finds.has.includes("lateClock")) setTally(run, "lateClock", 0)
      const eaten =
        finds.has.findLast((name) => name !== "spareTomorrow") ??
        "spareTomorrow"
      loseFind(run, eaten)
      events.push({ type: "eaten", find: eaten, x, y })
      for (const foe of foesNear(run, { x, y }, REACH)) {
        hit(run, foe, mightOf(run) * BURST, hero.x)
      }
    },
  },
}
