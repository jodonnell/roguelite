import type { Weapon } from "./weapon"

/** It has three strings left, and that is enough. */
export const fiddle: Weapon = {
  name: "Left-Behind Fiddle",
  blurb: "Hit up, ahead and down for a chord. Three different notes, that is.",
  stats: {
    damage: 8,
    push: 0.9,
    plunge: 1.2,
    reach: 158,
    goesHigh: true,
    windup: 5,
    active: 4,
    recovery: 7,
    way: "fiddle",
  },
}
