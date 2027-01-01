import type { Weapon } from "./weapon"

/** Knitted, asleep, and with an arm that gets longer. It has never let go in anger. */
export const sloth: Weapon = {
  name: "Clingy Sloth",
  blurb: "Up and attack: swing from the ceiling.",
  hero: "angler",
  tier: 1,
  change: ({ damage, reach }) => ({
    damage: damage * 1.15,
    reach: Math.round(reach * 0.82),
    goesHigh: true,
    way: "sloth",
  }),
}
