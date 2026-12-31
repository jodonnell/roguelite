import type { Weapon } from "./weapon"

/** Packed for all weathers by somebody who never left. It longs to go off. */
export const suitcase: Weapon = {
  name: "Overpacked Suitcase",
  blurb: "The farther you fall, the harder you land. Jump on enemies!",
  stats: {
    damage: 8,
    push: 1.2,
    plunge: 1.3,
    reach: 138,
    windup: 6,
    active: 5,
    recovery: 11,
    way: "suitcase",
  },
}
