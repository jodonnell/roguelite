import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const doorward: HeroKind = {
  name: "Doorward",
  blurb:
    "With his door he is slow, and safe from behind. Set down, it leaves him quick and bare.",
  knack: "Set down the door, wind it up with the key, and burst out",
  attack: "Let them in, and out behind you",
  dash: "Ride your door for as long as you hold it",
  stats: {
    ...PLAIN_STATS,
    health: 128,
    speed: 7,
    fallSpeed: 26,
    dashRest: 40,
    weight: 1.7,
    damage: 17,
    push: 1.6,
    plunge: 1.3,
    bounce: 17,
    reach: 148,
    windup: 11,
    active: 5,
    recovery: 15,
    doorDamage: 16,
  },
  // The door itself he never leaves. It is on his back then.
  weapon: {
    name: "Great Key",
    blurb: "With this in his hand, the door is his weapon again.",
  },
  hand: { strength: 1.25, tempo: 1.25, arm: 1 },
}
