import type { Weapon } from "./weapon"

/** It hurts nobody. What it sweeps them into does. */
export const broom: Weapon = {
  name: "Scullery Broom",
  blurb: "Sweep them into walls, and into each other. That is what hurts.",
  stats: {
    damage: 4,
    push: 2.5,
    plunge: 2,
    reach: 202,
    windup: 6,
    active: 5,
    recovery: 9,
    hitFreeze: 3,
    way: "broom",
  },
}
