import type { Weapon } from "./weapon"

/** It lies at doors to keep the draught out, and has never had enough to eat. */
export const dachshund: Weapon = {
  name: "Draught Dachshund",
  blurb: "Feed it bites, foes and shots. It grows with every meal.",
  stats: {
    damage: 6.5,
    push: 0.8,
    plunge: 1.3,
    reach: 122,
    lunge: 5,
    windup: 4,
    active: 4,
    recovery: 7,
    way: "dachshund",
  },
}
