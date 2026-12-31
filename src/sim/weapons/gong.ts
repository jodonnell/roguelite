import type { Weapon } from "./weapon"

/** Struck for dinner every day for two hundred years. It remembers each time. */
export const gong: Weapon = {
  name: "Offended Gong",
  blurb:
    "Strike as they strike: it takes the hit. Then hit them back, much louder.",
  stats: {
    damage: 9,
    push: 1.1,
    plunge: 1.3,
    reach: 128,
    lunge: 6,
    windup: 7,
    active: 5,
    recovery: 13,
    way: "gong",
  },
}
