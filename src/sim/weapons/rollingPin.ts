import type { Weapon } from "./weapon"

/** As long as a beam, and it has never once gone round anything. */
export const rollingPin: Weapon = {
  name: "Runaway Rolling Pin",
  blurb: "Hold, let go: it rolls over them all.",
  hero: "miller",
  tier: 3,
  change: ({ damage, reach }) => ({
    damage: damage * 0.85,
    reach: Math.round(reach * 0.85),
    way: "rollingPin",
  }),
}
