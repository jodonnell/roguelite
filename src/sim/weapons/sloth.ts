import type { Weapon } from "./weapon"

/** Knitted, asleep, and with an arm that gets longer. It has never let go in anger. */
export const sloth: Weapon = {
  name: "Clingy Sloth",
  blurb: "Up and attack: swing from the ceiling. Jump to fly off.",
  stats: {
    damage: 8.5,
    push: 1,
    plunge: 1.2,
    reach: 146,
    goesHigh: true,
    windup: 5,
    active: 5,
    recovery: 8,
    way: "sloth",
  },
}
