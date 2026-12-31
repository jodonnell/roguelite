import type { Weapon } from "./weapon"

/** It hits no harder than a spoon does, but fast, as long as it is empty. */
export const ladle: Weapon = {
  name: "Soup Ladle",
  blurb: "Fast while empty. Fill it with hits or shots. Up: serve it early.",
  stats: {
    damage: 7,
    push: 0.9,
    plunge: 1.3,
    reach: 148,
    windup: 5,
    active: 7,
    recovery: 8,
    way: "ladle",
    ladleful: 4,
    soupDamage: 3.4,
  },
}
