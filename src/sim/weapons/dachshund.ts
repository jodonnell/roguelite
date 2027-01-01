import type { Weapon } from "./weapon"

/** It lies at doors to keep the draught out, and has never had enough to eat. */
export const dachshund: Weapon = {
  name: "Draught Dachshund",
  blurb: "Every hit makes it longer. Hurt, it shrinks.",
  hero: "doorward",
  tier: 3,
  change: ({ damage, reach }) => ({
    damage: damage * 0.43,
    reach: Math.round(reach * 0.82),
    lunge: 5,
    windup: 5,
    recovery: 8,
    way: "dachshund",
  }),
}
