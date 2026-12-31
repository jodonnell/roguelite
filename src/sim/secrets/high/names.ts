/** The small secrets of the last three parts. What each is like is in `kinds.ts`. */
export const HIGH_NAMES = [
  "looseThread",
  "thirstyPot",
  "fallingStar",
  "farRoof",
  "signHere",
  "fullStop",
] as const

export type HighName = (typeof HIGH_NAMES)[number]
