import { type CandleName, candleNames } from "./candles"
import type { Guild } from "./guild"

/*
 * Who may light which candles at the gate. Nobody can before the first win. Each time
 * that a guild wins with all it may light, it may light one more. Once a lord has
 * fallen, there is also a door into the part behind it.
 */

/** There are so many more to choose from than may be lit. */
const TO_SPARE = 2

const hasCandles = ({ wins }: Guild): boolean => wins > 0

/** There is something to choose at it once a lord has fallen, on the way or at last. */
export const hasGate = ({ bosses }: Pick<Guild, "bosses">): boolean =>
  bosses > 0

/** How many may burn at the same time. */
export const mostLit = (guild: Guild): number =>
  hasCandles(guild) ? Math.min(candleNames.length, guild.brightest + 1) : 0

/** Those that there are to choose from, the easiest first. */
export const openCandles = (guild: Guild): readonly CandleName[] =>
  hasCandles(guild) ? candleNames.slice(0, mostLit(guild) + TO_SPARE) : []

/** The candles that burn for who sets out in this part: only the first has any. */
export const litFor = (
  { lit }: Pick<Guild, "lit">,
  part: number,
): readonly CandleName[] => (part === 0 ? lit : [])

/** Lights a candle or puts it out. Tells whether that could be done. */
export const toggleCandle = (guild: Guild, name: CandleName): boolean => {
  const { lit } = guild
  if (lit.includes(name)) {
    guild.lit = lit.filter((other) => other !== name)
    return true
  }
  if (lit.length >= mostLit(guild)) return false
  if (!openCandles(guild).includes(name)) return false
  // They burn in their own order, whichever was lit first.
  guild.lit = candleNames.filter((one) => one === name || lit.includes(one))
  return true
}
