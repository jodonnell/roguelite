import type { Weapon } from "./weapon"

/** Thrown, not swung. Where one stands decides what it meets on its way home. */
export const pretzel: Weapon = {
  name: "Homesick Pretzel",
  blurb: "Throw it. It comes back into their backs.",
  hero: "magpie",
  tier: 0,
  change: ({ damage }) => ({
    damage: damage * 1.5,
    reach: 470,
    cuts: 1,
    lunge: 0,
    windup: 4,
    active: 2,
    recovery: 6,
    hitFreeze: 3,
    isThrown: true,
    goesHigh: true,
  }),
}
