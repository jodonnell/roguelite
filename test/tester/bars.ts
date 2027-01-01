import { createLordBars } from "@/src/draw/hud/lords"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

/** A bar that fades may still be seen for so long. */
const FADES = STEPS_PER_SECOND

/**
 * Watches the bars of lords and of the hunter: whoever has one is there, has fallen in the
 * same fight, or has only just gone.
 */
export const watchBars = () => {
  const bars = createLordBars()
  const troubles = new Set<string>()
  let drawn: Run | null = null
  let here: readonly FoeName[] = []
  /** For how long each that has a bar has been gone from the room of the hero. */
  let gone = new Map<FoeName, number>()
  return {
    look(run: Run) {
      if (drawn !== run) bars.clear()
      drawn = run
      const now = bars.draw(run, 1 / STEPS_PER_SECOND)
      here = now.here.map(({ kind }) => kind)
      const shown = now.alpha > 0 ? now.names : []
      for (const kind of here) {
        if (run.ending !== "home" && !shown.includes(kind))
          troubles.add(`no bar of the ${kind}`)
      }
      const before = gone
      gone = new Map()
      for (const kind of shown) {
        if (here.includes(kind)) continue
        // One of two lords keeps its bar until the other has fallen as well.
        const isInFight = shown.some((other) => here.includes(other))
        const steps = isInFight ? 0 : (before.get(kind) ?? 0) + 1
        gone.set(kind, steps)
        if (steps > FADES || (isInFight && kind === "vespergilt"))
          troubles.add(`a bar of a ${kind} that is gone`)
      }
    },
    troubles: () => [...troubles],
  }
}
