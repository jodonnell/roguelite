import type { Weapon } from "./weapon"

/** Packed for all weathers by somebody who never left. It longs to go off. */
export const suitcase: Weapon = {
  name: "Overpacked Saddlebag",
  blurb: "Land with a bang. Higher jumps hit harder.",
  hero: "warhorse",
  tier: 1,
  change: ({ damage, reach }) => ({
    damage: damage * 1.22,
    // It is no lance, and has to be near for everything.
    reach: Math.round(reach * 0.78),
    way: "suitcase",
  }),
}
