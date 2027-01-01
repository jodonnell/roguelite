import type { Weapon } from "./weapon"

/** It has three strings left, and that is enough. */
export const fiddle: Weapon = {
  name: "Left-Behind Fiddle",
  blurb: "Cast up, ahead and down: a chord rings.",
  hero: "foxglove",
  tier: 0,
  change: ({ damage }) => ({
    damage: damage * 0.85,
    way: "fiddle",
  }),
}
