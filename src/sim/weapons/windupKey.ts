import type { Weapon } from "./weapon"

/** For the largest toys there ever were. It fits whoever it is put into. */
export const windupKey: Weapon = {
  name: "Wind-Up Key",
  blurb: "Hit enemies, then slam: they whir into others.",
  hero: "doorward",
  tier: 1,
  change: ({ damage }) => ({
    damage: damage * 0.8,
    windup: 7,
    recovery: 10,
    way: "windupKey",
  }),
}
