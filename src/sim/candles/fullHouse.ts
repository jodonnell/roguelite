import type { Candle } from "./candle"

/** So many champions are at home in a castle, whatever else it holds. */
export const CHAMPIONS = 3

/**
 * One more foe comes along in each room: see `company.ts`. One more has a turn at the
 * same time, in `turns.ts`, and two of them do something together sooner, in `pairs/`.
 */
export const fullHouse: Candle = {
  name: "The Full House",
  rule: "More enemies attack at once. There are also three champions.",
  riches: 0.05,
  flame: "#ffd45a",
}
