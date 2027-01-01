import { drawHeirs, statsOf } from "@/src/sim/heirs"
import { carriedBy } from "@/src/sim/heaps"
import { endRun, isHome, type Legacy } from "@/src/sim/legacy"
import { paidBy, withVows } from "@/src/sim/promises"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { readBack, writeDown } from "@/src/sim/writeDown"

/* What must hold once a run is over, and of whoever could set out after it. */

/** All the gold there is: at home, with the hunter and with the lucky one. */
const goldOf = ({ gold, hoard, luck }: Legacy) => gold + hoard.gold + luck.gold

/**
 * Hands a run down to a copy of this family, and tells of all that is wrong then: gold
 * that is gone or came from nowhere, or a promise that nobody could keep.
 */
export const troublesAfter = (family: Legacy, run: Run): string[] => {
  if (!run.ending) return []
  const troubles: string[] = []
  const legacy = readBack(writeDown(family)) as Legacy
  const { gold } = legacy
  const due = (run.lucky?.due ?? 0) + (run.vow?.due ?? 0)
  const here = run.gold + run.hoard.gold + paidBy(run) + due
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

  for (const heir of withVows(drawHeirs(legacy), legacy)) {
    const { vow } = heir
    if (!vow || !("of" in vow)) continue
    const next = startRun({
      random: legacy.random,
      heir,
      stats: statsOf(heir, legacy.levels),
      color: 0,
      part: vow.part,
      gone: legacy.family.length,
      beaten: legacy.beaten,
      hoard: legacy.hoard,
      luck: legacy.luck,
    })
    const { vow: sworn } = next
    const isThere =
      vow.kind === "hat"
        ? !!sworn?.place
        : !!sworn?.foe &&
          next.rooms[sworn.foe.room].foes.some(
            ({ hat, kind }) => hat && kind === vow.foe,
          )
    if (!isThere) troubles.push(`nobody could keep the ${vow.kind} promised`)
    if (vow.isLast && next.lucky) troubles.push("the last hat is there twice")
  }
  return troubles
}
