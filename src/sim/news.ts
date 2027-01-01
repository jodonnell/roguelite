import { openCandles } from "./gate"
import { affordableWeapons } from "./gear/arms"
import { affordablePieces } from "./gear/wardrobe"
import { type Legacy, openParts } from "./legacy"

/*
 * What a family hasn't seen yet of the places that it needn't go to on its way from
 * one run to the next. So each can tell when it is worth a visit.
 */

/** What there is to be seen in each place now. */
const PLACES = {
  chronicle: ({ deeds }: Legacy): readonly string[] => deeds,
  /** The blueprints that came home, and which of them there is gold for. */
  wardrobe: (legacy: Legacy): readonly string[] => [
    ...Object.entries(legacy.gear.prints).flatMap(([piece, tiers]) =>
      tiers.map((tier) => piece + tier),
    ),
    ...affordablePieces(legacy),
    ...legacy.arms.prints.map((name) => `${name} found`),
    ...affordableWeapons(legacy),
  ],
  /** The candles, and the ways into deeper parts. */
  gate: (legacy: Legacy): readonly string[] => [
    ...openCandles(legacy),
    ...openParts(legacy).slice(1).map(String),
  ],
}
export type NewsPlace = keyof typeof PLACES

export const newsAt = (legacy: Legacy, place: NewsPlace): readonly string[] => {
  const seen = legacy.looked[place] ?? []
  return PLACES[place](legacy).filter((one) => !seen.includes(one))
}

/** From now on, all that is there is known. */
export const lookAt = (legacy: Legacy, place: NewsPlace) => {
  const seen = legacy.looked[place] ?? []
  legacy.looked[place] = [...seen, ...newsAt(legacy, place)]
}
