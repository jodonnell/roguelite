import type { Weapon } from "./weapon"

/** It hits no harder than a spoon does. What is in it is another matter. */
export const ladle: Weapon = {
  name: "Soup Ladle",
  blurb: "Catch shots and throw them back. Hits fill it, too.",
  stats: {
    damage: 7,
    push: 0.9,
    plunge: 1.3,
    reach: 148,
    windup: 5,
    active: 7,
    recovery: 8,
    ladleful: 4,
    soupDamage: 3.4,
  },
}
