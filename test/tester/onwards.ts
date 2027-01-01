import type { Run } from "@/src/sim/state"
import { type Trouble, watch } from "./watch"

/** Watches a run through all parts of the castle that it gets to. */
export const watchAll = (first: Run) => {
  const before: Trouble[] = []
  let run = first
  let watcher = watch(run)
  return {
    look: () => watcher.look(),
    /** The hero is in the next part now, and has to have all with it that it had. */
    goOn(next: Run) {
      before.push(...watcher.troubles())
      const tell = (what: string) => before.push({ what, step: run.step })
      if (next.gold !== run.gold) tell("gold lost on the way")
      if (next.hero.health < Math.min(run.hero.health, run.stats.health))
        tell("health lost on the way")
      if (next.weapon !== run.weapon) tell("a weapon lost on the way")
      if (next.spell?.name !== run.spell?.name) tell("a spell lost on the way")
      if (next.hoard !== run.hoard) tell("a hoard lost on the way")
      run = next
      watcher = watch(run)
    },
    troubles: (): readonly Trouble[] => [...before, ...watcher.troubles()],
  }
}
