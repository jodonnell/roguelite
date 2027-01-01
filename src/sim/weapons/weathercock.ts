import type { Weapon } from "./weapon"

/** It has looked into every wind there was, and has pecked at each. */
export const weathercock: Weapon = {
  name: "Weathercock",
  blurb: "Beak hits let you peck again at once.",
  hero: "grandmother",
  tier: 1,
  change: ({ damage, reach }) => ({
    damage: damage * 0.9,
    reach: Math.round(reach * 1.14),
    tipRecovery: 3,
    goesHigh: true,
    // It goes straight ahead, and not over her head.
    over: -36,
    windup: 6,
    recovery: 11,
  }),
}
