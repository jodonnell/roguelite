import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const doorward: HeroKind = {
  name: "Doorward",
  blurb: "Sets down a door, and slams it on enemies.",
  knack: "Set down the door. Press again to burst out of it",
  attack: "Swing the door. Once it stands: slam it, or hold to call it",
  dash: "Ride your door for as long as you hold it",
  stats: {
    ...PLAIN_STATS,
    leisure: 1.35,
    health: 108,
    // He is broad, and used to doors.
    tender: 0.88,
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
    doorDamage: 16,
    ownAttack: "doorward",
  },
  // The door itself he never leaves. It is on his back then.
  weapon: {
    name: "Great Key",
    blurb: "With this in his hand, the door is his weapon again.",
  },
}
