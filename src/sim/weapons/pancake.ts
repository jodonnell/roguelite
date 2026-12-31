import type { Weapon } from "./weapon"

/** A pan is a pan. The pancake is what they are afraid of. */
export const pancake: Weapon = {
  name: "Restless Pancake",
  blurb:
    "Toss it at them, and be there when it comes down. Each catch heats it.",
  stats: {
    damage: 6,
    push: 0.9,
    plunge: 1.3,
    reach: 142,
    goesHigh: true,
    windup: 5,
    active: 4,
    recovery: 7,
    way: "pancake",
  },
}
