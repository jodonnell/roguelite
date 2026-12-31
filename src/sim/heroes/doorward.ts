import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const doorward: HeroKind = {
  name: "Doorward",
  blurb:
    "Spell sets down his door. He fights on with its key, and then bursts out of the door.",
  knack: "Set down the door, and burst out of it later",
  stats: {
    ...PLAIN_STATS,
    health: 105,
    speed: 8.4,
    weight: 1.3,
    damage: 15,
    push: 1.5,
    plunge: 1.3,
    bounce: 17,
    reach: 148,
    windup: 9,
    active: 5,
    recovery: 12,
    doorDamage: 15,
  },
  // The door itself he never leaves. It is on his back then.
  weapon: {
    name: "Great Key",
    blurb: "With this in his hand, the door is his weapon again.",
  },
  hand: { strength: 1.25, tempo: 1.25, arm: 1 },
}
