import type { Run } from "@/src/sim/state"
import { candleOf } from "./index"

/** Lets all candles that burn do what they do. */
export const stepCandles = (run: Run) => {
  const { candles } = run
  for (const name of candles.lit) candleOf(name).step?.(run)
  candles.at = run.at
}
