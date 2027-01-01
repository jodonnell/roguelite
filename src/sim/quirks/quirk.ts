import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"

/** Something odd about a ringer. It changes how it plays, or how it looks. */
export type Quirk = Readonly<{
  name: string
  blurb: string
  /** Changes the hero's stats, before the run begins. */
  change?: (stats: Stats) => void
  /** Does something of its own in every step of a run, before blows are dealt. */
  step?: (run: Run) => void
  /** Answers to what happened in a step, once all of it is over. */
  react?: (run: Run) => void
}>
