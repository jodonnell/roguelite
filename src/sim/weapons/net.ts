import type { Weapon } from "./weapon"

/** For whatever is in a moat. It has never come up empty. */
export const net: Weapon = {
  name: "Moat Net",
  blurb: "Scoop up everyone ahead. Throw all at once.",
  hero: "angler",
  tier: 3,
  change: ({ damage, windup, recovery }) => ({
    damage: damage * 0.85,
    windup: windup + 5,
    recovery: recovery + 9,
    way: "net",
  }),
}
