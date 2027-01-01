import type { Weapon } from "./weapon"

/** For the largest toys there ever were. It fits whoever it is put into. */
export const windupKey: Weapon = {
  name: "Wind-Up Key",
  blurb: "Hits wind enemies up. Slam to let go.",
  hero: "doorward",
  tier: 1,
  change: ({ damage }) => ({
    damage: damage * 0.8,
    windup: 7,
    recovery: 10,
    way: "windupKey",
  }),
}
