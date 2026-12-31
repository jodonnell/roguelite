import type { Candle } from "./candle"

/** Champions are met as if a room were so many screens farther from the start. */
export const CROWNED_SOONER = 2

/**
 * One more foe comes along in each room: see `company.ts`. One more has a turn at the
 * same time, in `turns.ts`, and two of them do something together sooner, in `pairs/`.
 */
export const fullHouse: Candle = {
  name: "The Full House",
  rule: "Everybody is home. Foes attack together, and their champions come sooner.",
  riches: 0.05,
  flame: "#ffd45a",
}
