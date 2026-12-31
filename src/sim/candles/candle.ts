import type { Run } from "@/src/sim/state"

/** One of the candles at the gate. Who lights it chooses a rule for the castle. */
export type Candle = Readonly<{
  name: string
  /** What it does, in one line. */
  rule: string
  /** How much more gold there is in the castle for it, as a part of what there was. */
  riches: number
  /** The color of its flame. Red is for danger, so it is never that. */
  flame: string
  /** What it does in each step of a run, at the very end of it. */
  step?: (run: Run) => void
}>
