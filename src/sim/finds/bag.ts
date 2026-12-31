import type { Run } from "@/src/sim/state"
import type { Finds } from "./find"
import { type FindName, findOf } from "./index"

export const createFinds = (at: number): Finds => ({
  has: [],
  changed: null,
  tallies: {},
  saved: {},
  restsUntil: {},
  things: [],
  at,
  opened: [],
  bundles: [],
  seller: null,
  offer: null,
  wasUp: false,
})

/** Lets a find change the stats, and the hero have what they give at once. */
const changeBy = ({ hero, stats }: Run, name: FindName) => {
  const { change } = findOf(name)
  change?.(stats)
  hero.health = Math.min(hero.health, stats.health)
  hero.dashes = Math.max(hero.dashes, stats.dashes)
}

/** If somebody has given the run other stats, the finds change those as well. */
export const keepChanged = (run: Run) => {
  if (run.finds.changed === run.stats) return
  run.finds.changed = run.stats
  for (const name of run.finds.has) changeBy(run, name)
}

/** Puts a find into the bag. Nobody has the same one twice. */
export const giveFind = (run: Run, name: FindName) => {
  if (run.finds.has.includes(name)) return
  keepChanged(run)
  run.finds.has.push(name)
  changeBy(run, name)
}
