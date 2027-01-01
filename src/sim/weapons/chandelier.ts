import type { Weapon } from "./weapon"

/** Off its hook at last, and it won't stop for anybody. */
export const chandelier: Weapon = {
  name: "Runaway Chandelier",
  blurb: "Every light you cast whirls it around you.",
  hero: "foxglove",
  tier: 3,
  change: ({ damage, reach }) => ({
    damage: damage * 0.76,
    reach: Math.round(reach * 1.48),
    isLoose: true,
    way: "chandelier",
  }),
}
