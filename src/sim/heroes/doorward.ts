import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const doorward: HeroKind = {
  name: "Doorward",
  blurb: "His door fights for him. Set it down, lead them to it, and slam it.",
  knack: "Set down the door, and burst out of it again",
  attack: "Let them in, and out behind you. Slam a door that stands",
  dash: "Ride your door for as long as you hold it",
  stats: {
    ...PLAIN_STATS,
    health: 128,
    speed: 7,
    dashRest: 40,
    weight: 1.7,
    damage: 18,
    push: 1.6,
    plunge: 1.3,
    bounce: 17,
    reach: 148,
    windup: 9,
    active: 5,
    recovery: 13,
    // He has a door before him then.
    steadiness: 0.5,
    doorDamage: 19,
    ownAttack: "doorward",
  },
  // The door itself he never leaves. It is on his back then.
  weapon: {
    name: "Great Key",
    blurb: "With this in his hand, the door is his weapon again.",
  },
  hand: { strength: 1.25, tempo: 1.25, arm: 1 },
}
