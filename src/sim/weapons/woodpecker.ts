import type { Weapon } from "./weapon"

/** It does nothing but peck, and sooner or later it is through. */
export const woodpecker: Weapon = {
  name: "Woodpecker",
  blurb: "Keep pecking, and fronts hurt like backs.",
  hero: "magpie",
  tier: 2,
  change: ({ damage, reach }) => ({
    damage: damage * 1.25,
    push: 0.1,
    reach: Math.round(reach * 0.78),
    cuts: 1,
    lunge: 0,
    recoil: 0,
    active: 2,
    recovery: 3,
    repeats: true,
    way: "woodpecker",
  }),
}
