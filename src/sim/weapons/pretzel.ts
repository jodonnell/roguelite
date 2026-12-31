import type { Weapon } from "./weapon"

/** Thrown, not swung. Where one stands decides what it meets on its way home. */
export const pretzel: Weapon = {
  name: "Homesick Pretzel",
  blurb: "Throw it, and it comes home, hungrier. Attack again to call it.",
  stats: {
    damage: 8,
    push: 0.5,
    plunge: 1,
    reach: 470,
    lunge: 0,
    windup: 5,
    active: 2,
    recovery: 7,
    hitFreeze: 3,
    isThrown: true,
    goesHigh: true,
  },
}
