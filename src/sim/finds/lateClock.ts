import type { Run } from "@/src/sim/state"
import { mendCrown } from "./eggshellCrown"
import type { Find } from "./find"
import { heroMiddle, setTally, tallyOf, tell } from "./harm"

/** For how long a wound can still be undone. */
export const LATE_STEPS = 360

/** For how many steps that still is so. */
export const lateFor = ({ finds }: Run): number => finds.saved.lateClock ?? 0

const forget = (run: Run) => {
  setTally(run, "lateClock", 0)
  run.finds.saved.lateClock = 0
}

/** Its tally is what the last wound took. */
export const lateClock: Find = {
  name: "The Clock That Runs Late",
  line: "It is very sorry. Your wound was meant for somebody else.",
  does: "Kill within 6 seconds: your wound heals.",
  theme: "thorns",
  on: {
    heroHurt(run, { damage }) {
      // Honey may have taken all of it.
      if (run.ending || damage === 0) return
      setTally(run, "lateClock", damage)
      run.finds.saved.lateClock = LATE_STEPS
    },
    hatch: forget,
    foeFell(run) {
      const late = tallyOf(run, "lateClock")
      if (late === 0) return
      forget(run)
      const { hero, stats } = run
      const value = Math.min(late, stats.health - hero.health)
      hero.health += value
      mendCrown(run)
      tell(run, "lateClock", heroMiddle(run), 110, value)
    },
  },
  step(run) {
    if (lateFor(run) === 0) return
    run.finds.saved.lateClock = lateFor(run) - 1
    if (lateFor(run) === 0) forget(run)
  },
  count: (run) => Math.ceil(lateFor(run) / 60),
}
