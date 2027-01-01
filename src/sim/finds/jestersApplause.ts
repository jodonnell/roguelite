import type { Find } from "./find"
import { heroMiddle, setTally, tallyOf, tell } from "./harm"
import { bringSpell } from "./spellbook"

export const CLAP_STEPS = 300

/** Its tally is for how many steps they still clap. */
export const jestersApplause: Find = {
  name: "Applause for a Jester",
  line: "Kept in a tin since his last joke, which was not his best.",
  does: "Spells double your damage for 5 seconds.",
  more: "A hit that does double damage is a crit.",
  theme: "spells",
  found: bringSpell,
  on: {
    spell(run, { deed }) {
      if (deed !== "cast") return
      setTally(run, "jestersApplause", CLAP_STEPS)
      tell(run, "jestersApplause", heroMiddle(run), 130)
    },
  },
  step(run) {
    const steps = tallyOf(run, "jestersApplause")
    if (steps === 0) return
    setTally(run, "jestersApplause", steps - 1)
    run.finds.crit.isSure = true
  },
  count: (run) => Math.ceil(tallyOf(run, "jestersApplause") / 60),
  isOut: (run) => tallyOf(run, "jestersApplause") === 0,
}
