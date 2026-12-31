import type { Weapon } from "./weapon"

/** It does nothing but peck. One has to stay close, and not be hit there. */
export const woodpecker: Weapon = {
  name: "Woodpecker",
  blurb: "Hold to peck. It gets angrier with every peck that hits.",
  stats: {
    damage: 3.4,
    push: 0.12,
    plunge: 2.5,
    reach: 96,
    lunge: 6,
    recoil: 0,
    windup: 2,
    active: 2,
    recovery: 3,
    repeats: true,
    hitFreeze: 2,
    streakDamage: 0.16,
    streakMost: 12,
    streakSteps: 50,
  },
}
