import type { Run } from "@/src/sim/state"
import { mendCrown } from "./eggshellCrown"
import type { Find } from "./find"
import { heroMiddle, setTally, tallyOf, tell } from "./harm"

/** For how long a wound can be put off. */
export const LATE_STEPS = 360

/** For how many steps it can still be forgotten. */
export const lateFor = ({ finds }: Run): number => finds.saved.lateClock ?? 0

const forget = (run: Run) => {
  setTally(run, "lateClock", 0)
  run.finds.saved.lateClock = 0
}

/** The hero has just got up again, and what was before is over. */
const hasRisen = ({ events }: Run) =>
  events.some(
    (event) =>
      event.type === "hatch" ||
      (event.type === "find" && event.find === "spareTomorrow"),
  )

export const lateClock: Find = {
  name: "The Clock That Runs Late",
  line: "It is very sorry, and your wound will be with you shortly.",
  does: "A wound comes six seconds late. Fell a foe before that, and it never comes. It can put off one at a time, but never your last.",
  about: "wounds",
  on: {
    heroHurt(run, { damage }) {
      if (run.ending || hasRisen(run) || tallyOf(run, "lateClock") > 0) return
      // Honey may have taken all of it.
      if (damage === 0) return
      const { hero, stats } = run
      hero.health = Math.min(stats.health, hero.health + damage)
      setTally(run, "lateClock", damage)
      run.finds.saved.lateClock = LATE_STEPS
    },
    hatch: forget,
    foeFell(run) {
      if (tallyOf(run, "lateClock") === 0) return
      forget(run)
      mendCrown(run)
      tell(run, "lateClock", heroMiddle(run), 110)
    },
  },
  step(run) {
    const late = tallyOf(run, "lateClock")
    if (late === 0) return
    run.finds.saved.lateClock = lateFor(run) - 1
    if (lateFor(run) > 0) return
    forget(run)
    const { hero } = run
    // It is only late, and doesn't fell anybody by itself.
    hero.health = Math.max(1, hero.health - late)
    tell(run, "lateClock", heroMiddle(run), 0)
  },
  count: (run) => Math.ceil(lateFor(run) / 60),
}
