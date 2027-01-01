import type { Weapon } from "./weapon"

/** A pan is a pan. The pancake is what they are afraid of. */
export const pancake: Weapon = {
  name: "Restless Pancake",
  blurb: "Toss and catch it. Every catch heats it.",
  hero: "miller",
  tier: 1,
  change: ({ damage, reach, windup, recovery }) => ({
    damage: damage * 0.54,
    reach: Math.round(reach * 0.8),
    windup: windup - 3,
    recovery: recovery - 4,
    goesHigh: true,
    way: "pancake",
  }),
}
