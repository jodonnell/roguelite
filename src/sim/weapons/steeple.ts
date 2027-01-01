import type { Weapon } from "./weapon"

/** The top of a tower, on a spring. With a horse behind it, it goes back up there. */
export const steeple: Weapon = {
  name: "Springy Steeple",
  blurb: "Attack at a gallop to vault, then dive.",
  hero: "warhorse",
  tier: 3,
  change: ({ damage, reach, plunge }) => ({
    damage: damage * 0.9,
    reach: Math.round(reach * 0.76),
    plunge: plunge * 1.3,
    windup: 5,
    recovery: 5,
    lunge: 17,
    recoil: 0,
    bounce: 20,
    vault: 24,
    streakDamage: 0.2,
    streakMost: 3,
    streakSteps: 20,
  }),
}
