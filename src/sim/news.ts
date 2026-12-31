import type { Legacy } from "./legacy"

/*
 * What a family hasn't seen yet of the places that it needn't go to on its way from
 * one run to the next. So each can tell when it is worth a visit.
 */

/** What there is to be seen in each place now. */
const PLACES = {
  chronicle: ({ deeds }: Legacy): readonly string[] => deeds,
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
