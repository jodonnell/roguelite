import { type CandleName, candleNames } from "./candles"
import type { Legacy } from "./legacy"

/*
 * Who may light which candles at the gate. Nobody can before the first win. Each time
 * that a family wins with all it may light, it may light one more.
 */

/** There are so many more to choose from than may be lit. */
const TO_SPARE = 2

export const hasGate = ({ bosses }: Pick<Legacy, "bosses">): boolean =>
  bosses > 0

/** How many may burn at the same time. */
export const mostLit = (legacy: Legacy): number =>
  hasGate(legacy) ? Math.min(candleNames.length, legacy.brightest + 1) : 0

/** Those that there are to choose from, the easiest first. */
export const openCandles = (legacy: Legacy): readonly CandleName[] =>
  hasGate(legacy) ? candleNames.slice(0, mostLit(legacy) + TO_SPARE) : []

/** Lights a candle or puts it out. Tells whether that could be done. */
export const toggleCandle = (legacy: Legacy, name: CandleName): boolean => {
  const { lit } = legacy
  if (lit.includes(name)) {
    legacy.lit = lit.filter((other) => other !== name)
    return true
  }
  if (lit.length >= mostLit(legacy)) return false
  if (!openCandles(legacy).includes(name)) return false
  // They burn in their own order, whichever was lit first.
  legacy.lit = candleNames.filter((one) => one === name || lit.includes(one))
  return true
}
