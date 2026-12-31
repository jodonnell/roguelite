import type { Run } from "@/src/sim/state"
import type { Find } from "./find"
import { hasFind, heroMiddle, setTally, tallyOf, tell } from "./harm"

const FORCE = 2
/** It burns below this part of the hero's health. */
const LOW = 0.5

export const isLit = (run: Run): boolean =>
  hasFind(run, "lastCandleEnd") && run.hero.health < run.stats.health * LOW

/** Its tally is 1 while it burns. */
export const lastCandleEnd: Find = {
  name: "The Last Candle-End",
  line: "It has seen brighter evenings, and finer ones, and longer ones.",
  does: "Below half health, you deal double damage.",
  theme: "thorns",
  step(run) {
    const isNew = isLit(run) && tallyOf(run, "lastCandleEnd") === 0
    setTally(run, "lastCandleEnd", isLit(run) ? 1 : 0)
    if (isNew) tell(run, "lastCandleEnd", heroMiddle(run), 90)
    if (isLit(run)) run.finds.force *= FORCE
  },
  isOut: (run) => !isLit(run),
}
