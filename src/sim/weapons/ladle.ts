import type { Weapon } from "./weapon"

/** It hits no harder than a spoon does. What is in it is another matter. */
export const ladle: Weapon = {
  name: "Soup Ladle",
  blurb: "Catch what they throw, or fill it with hits. Then serve it hot.",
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
