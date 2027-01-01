import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import {
  foesNear,
  hasFind,
  heroMiddle,
  hit,
  mightOf,
  setTally,
  tallyOf,
  tell,
} from "./harm"

const SHARDS_REACH = 260
const SHARDS = 1.6

/** Its tally is 1 while it is broken. */
export const isWhole = (run: Run): boolean =>
  hasFind(run, "eggshellCrown") && tallyOf(run, "eggshellCrown") === 0

/** Puts all the pieces together again. */
export const mendCrown = (run: Run) => {
  if (!hasFind(run, "eggshellCrown") || isWhole(run)) return
  setTally(run, "eggshellCrown", 0)
  tell(run, "eggshellCrown", heroMiddle(run), 90)
}

export const eggshellCrown: Find = {
  name: "The Eggshell Crown",
  line: "Everybody bows. Whatever you do, don't bow back.",
  does: "Every hit does double damage until you're hurt.",
  more: "The next room mends it.",
  theme: "crits",
  enter: mendCrown,
  step(run) {
    if (isWhole(run)) run.finds.crit.isSure = true
  },
  on: {
    heroHurt(run, { damage }) {
      if (run.ending || damage === 0 || !isWhole(run)) return
      setTally(run, "eggshellCrown", 1)
      const from = heroMiddle(run)
      tell(run, "eggshellCrown", from, SHARDS_REACH)
      for (const foe of foesNear(run, from, SHARDS_REACH)) {
        hit(run, foe, mightOf(run) * SHARDS, from.x)
      }
    },
  },
  isOut: (run) => !isWhole(run),
}
