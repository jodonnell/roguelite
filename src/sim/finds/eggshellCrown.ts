import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foesNear,
  hasFind,
  hasJustWon,
  heroMiddle,
  hit,
  mightOf,
  setTally,
  tallyOf,
  tell,
} from "./harm"

const FORCE = 2
const SHARDS_REACH = 260
const SHARDS = 1.6

/** Its tally is the step in which it broke, or 0 while it is whole. */
export const isWhole = (run: Run): boolean =>
  hasFind(run, "eggshellCrown") && tallyOf(run, "eggshellCrown") === 0

/** Whether it takes the wound of this step for whatever else would mind. */
export const isShielded = (run: Run): boolean =>
  isWhole(run) ||
  (hasFind(run, "eggshellCrown") && tallyOf(run, "eggshellCrown") === run.step)

/** Puts all the pieces together again. */
export const mendCrown = (run: Run) => {
  if (!hasFind(run, "eggshellCrown") || isWhole(run)) return
  setTally(run, "eggshellCrown", 0)
  tell(run, "eggshellCrown", heroMiddle(run), 90)
}

export const eggshellCrown: Find = {
  name: "The Eggshell Crown",
  line: "Everybody bows. Whatever you do, don't bow back.",
  does: "While it is whole, you hit twice as hard. A wound breaks it, hurts twice as much, and shells fly. Win a room to mend it.",
  about: "unhurt",
  step(run) {
    if (isWhole(run)) run.finds.force *= FORCE
  },
  on: {
    heroHurt(run, { damage }) {
      if (run.ending || !isWhole(run)) return
      setTally(run, "eggshellCrown", run.step)
      const { hero } = run
      // By itself it takes nobody's last.
      hero.health = Math.max(1, hero.health - damage)
      const from = heroMiddle(run)
      tell(run, "eggshellCrown", from, SHARDS_REACH)
      for (const foe of foesNear(run, from, SHARDS_REACH)) {
        hit(run, foe, mightOf(run) * SHARDS, from.x)
      }
    },
    foeFell(run) {
      if (hasJustWon(run)) mendCrown(run)
    },
  },
  isOut: (run) => !isWhole(run),
}
