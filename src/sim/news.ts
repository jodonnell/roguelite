import { openCandles } from "./gate"
import { affordableWeapons } from "./gear/arms"
import { affordablePieces } from "./gear/wardrobe"
import { type Guild, openParts } from "./guild"

/*
 * What a guild hasn't seen yet of the places that it needn't go to on its way from
 * one run to the next. So each can tell when it is worth a visit.
 */

/** What there is to be seen in each place now. */
const PLACES = {
  chronicle: ({ deeds }: Guild): readonly string[] => deeds,
  /** The blueprints that came home, and which of them there is gold for. */
  wardrobe: (guild: Guild): readonly string[] => [
    ...Object.entries(guild.gear.prints).flatMap(([piece, tiers]) =>
      tiers.map((tier) => piece + tier),
    ),
    ...affordablePieces(guild),
    ...guild.arms.prints.map((name) => `${name} found`),
    ...affordableWeapons(guild),
  ],
  /** The candles, and the ways into deeper parts. */
  gate: (guild: Guild): readonly string[] => [
    ...openCandles(guild),
    ...openParts(guild).slice(1).map(String),
  ],
}
export type NewsPlace = keyof typeof PLACES

export const newsAt = (guild: Guild, place: NewsPlace): readonly string[] => {
  const seen = guild.looked[place] ?? []
  return PLACES[place](guild).filter((one) => !seen.includes(one))
}

/** From now on, all that is there is known. */
export const lookAt = (guild: Guild, place: NewsPlace) => {
  const seen = guild.looked[place] ?? []
  guild.looked[place] = [...seen, ...newsAt(guild, place)]
}
