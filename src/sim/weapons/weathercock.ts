import type { Weapon } from "./weapon"

/**
 * Long, and only its tip is worth anything. Its pole shoves away what is too near,
 * out to where the beak is.
 */
export const weathercock: Weapon = {
  name: "Weathercock",
  blurb: "Hit with the beak and peck again at once. Up: peck overhead.",
  stats: {
    damage: 12,
    nearDamage: 0.3,
    nearPush: 2,
    tipRecovery: 4,
    goesHigh: true,
    tipFrom: 0.6,
    push: 1.2,
    plunge: 0.7,
    reach: 290,
    over: -36,
    lunge: 0,
    windup: 8,
    active: 4,
    recovery: 13,
  },
}
