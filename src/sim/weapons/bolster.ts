import type { Weapon } from "./weapon"

/** Somebody has hidden a flatiron in it. The down is only in its way. */
export const bolster: Weapon = {
  name: "Bolster",
  blurb:
    "Beat the down out of it: there is an iron in there. Full, it shields you.",
  stats: {
    damage: 5,
    push: 2.2,
    plunge: 1.5,
    reach: 158,
    windup: 10,
    active: 5,
    recovery: 14,
    way: "bolster",
  },
}
