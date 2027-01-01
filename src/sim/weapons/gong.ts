import type { Weapon } from "./weapon"

/** Struck for dinner every day for two hundred years. It remembers each time. */
export const gong: Weapon = {
  name: "Offended Gong",
  blurb: "Takes hits while you swing. Then hits back.",
  hero: "bellguard",
  tier: 0,
  change: ({ damage, reach, push }) => ({
    damage: damage * 0.9,
    push: push * 1.1,
    // He has to let them come near.
    reach: Math.round(reach * 0.8),
    lunge: 6,
    windup: 7,
    recovery: 13,
    way: "gong",
  }),
}
