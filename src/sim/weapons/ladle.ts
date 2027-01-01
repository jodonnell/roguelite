import type { Weapon } from "./weapon"

/** She has fed worse than these. */
export const ladle: Weapon = {
  name: "Soup Ladle",
  blurb: "Hits fill it. Strike back to serve hot.",
  hero: "grandmother",
  tier: 3,
  change: ({ damage, reach }) => ({
    damage: damage * 0.9,
    reach: Math.round(reach * 0.72),
    way: "ladle",
    ladleful: 4,
    soupDamage: 7,
  }),
}
