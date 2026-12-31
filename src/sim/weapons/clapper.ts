import type { Weapon } from "./weapon"

/** The tongue of a great bell. A blow is worth as much as one dares to wait. */
export const clapper: Weapon = {
  name: "Bell Clapper",
  blurb: "Hold attack to hit harder. Then let go.",
  stats: {
    damage: 14,
    push: 1.5,
    plunge: 1.4,
    bounce: 16,
    reach: 172,
    windup: 9,
    active: 5,
    recovery: 15,
    chargeSteps: 50,
    chargeDamage: 3.2,
  },
}
