import type { Find } from "./find"
import { heroMiddle, setTally, tallyOf, tell } from "./harm"

/** The rest of a wound comes one by one, each after so many steps. */
const LATE_STEPS = 24

export const lateClock: Find = {
  name: "The Clock That Runs Late",
  line: "It is very sorry, and will be with you shortly.",
  does: "Half of each wound comes only little by little. Fell a foe before that, and it is forgotten. It can't put off your last.",
  on: {
    heroHurt(run, { damage }) {
      // Nor does it carry a wound over into a new life.
      if (run.ending || run.events.some(({ type }) => type === "hatch")) return
      const later = Math.floor(damage / 2)
      run.hero.health += later
      setTally(run, "lateClock", tallyOf(run, "lateClock") + later)
    },
    hatch(run) {
      setTally(run, "lateClock", 0)
    },
    foeFell(run) {
      if (tallyOf(run, "lateClock") === 0) return
      setTally(run, "lateClock", 0)
      tell(run, "lateClock", heroMiddle(run), 110)
    },
  },
  step(run) {
    const { hero, step } = run
    const later = tallyOf(run, "lateClock")
    if (later === 0 || step % LATE_STEPS !== 0) return
    setTally(run, "lateClock", later - 1)
    // It is only late, and doesn't fell anybody by itself.
    hero.health = Math.max(Math.min(1, hero.health), hero.health - 1)
  },
  count: (run) => tallyOf(run, "lateClock"),
}
