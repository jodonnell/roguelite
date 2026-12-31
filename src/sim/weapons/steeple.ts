import type { Weapon } from "./weapon"

/** The top of a tower, on a spring. Whoever holds it is hardly ever down. */
export const steeple: Weapon = {
  name: "Springy Steeple",
  blurb: "Attack to spring up, attack to come down. Never stop bouncing.",
  stats: {
    damage: 7,
    push: 0.8,
    plunge: 1.9,
    bounce: 21,
    reach: 112,
    windup: 4,
    active: 4,
    recovery: 3,
    vault: 23,
    streakDamage: 0.3,
    streakMost: 5,
    streakSteps: 14,
  },
}
