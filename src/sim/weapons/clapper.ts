import type { Weapon } from "./weapon"

/** The tongue of his own bell. A blow is worth as much as he dares to wait. */
export const clapper: Weapon = {
  name: "Bell Clapper",
  blurb: "Hold, and let go to toll all around.",
  hero: "bellguard",
  tier: 2,
  change: ({ damage, push }) => ({
    damage: damage * 1.15,
    push: push * 1.4,
    windup: 7,
    recovery: 13,
    chargeSteps: 36,
    chargeDamage: 2.8,
  }),
}
