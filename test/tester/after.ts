import { carriedBy } from "@/src/sim/heaps"
import { endRun, isHome, type Legacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { readBack, writeDown } from "@/src/sim/writeDown"

/* What must hold once a run is over. */

/** All the gold there is: at home, with the hunter and with the lucky one. */
const goldOf = ({ gold, hoard, luck }: Legacy) => gold + hoard.gold + luck.gold

/**
 * Hands a run down to a copy of this family, and tells of all that is wrong then, such as
 * gold that is gone or came from nowhere.
 */
export const troublesAfter = (family: Legacy, run: Run): string[] => {
  if (!run.ending) return []
  const troubles: string[] = []
  const legacy = readBack(writeDown(family)) as Legacy
  const { gold } = legacy
  const here = run.gold + run.hoard.gold + (run.lucky?.due ?? 0)
  endRun(legacy, run)
  // The first of all has something in its boots.
  if (family.family.length > 0 && goldOf(legacy) !== gold + here)
    troubles.push("gold that is gone after the run")
  const last = legacy.family.at(-1)
  if (last?.heaps) {
    const { home, lucky, hunter } = last.heaps
    if (home + lucky + hunter !== carriedBy(run))
      troubles.push("heaps that aren't all of the purse")
    const most = Math.floor(carriedBy(run) * run.stats.homeShare)
    if (home > Math.max(most, 0))
      troubles.push("too much gets home from a fall")
  }
  if (isHome(run) && legacy.luck.hats.length > 0)
    troubles.push("somebody has the hat of who is at home")
  return troubles
}
