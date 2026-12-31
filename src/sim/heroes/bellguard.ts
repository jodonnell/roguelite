import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const bellguard: HeroKind = {
  name: "Bellguard",
  blurb: "Takes a blow in the bell, and tolls it back.",
  knack: "Duck into the bell, just before a blow",
  attack: "Three blows. In the bell: toll it",
  dash: "Charge, and push foes into walls",
  stats: {
    ...PLAIN_STATS,
    health: 125,
    // The bell takes a part of each hit.
    tender: 0.74,
    damage: 10,
    reach: 165,
    windup: 5,
    active: 5,
    recovery: 9,
    speed: 9.5,
    ownAttack: "bellguard",
    ownDash: "bellguard",
    dashSpeed: 18,
    dashSteps: 18,
    dashRest: 64,
  },
  weapon: {
    name: "Old Sword",
    blurb: "It has served three bellguards. Long, quick and honest.",
  },
  hand: { strength: 1, tempo: 1, arm: 1 },
}
