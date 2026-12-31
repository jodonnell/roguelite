import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const bellguard: HeroKind = {
  name: "Bellguard",
  blurb:
    "Stands in the way. What his bell catches is light, for one great blow.",
  knack: "Duck just before a blow. Then attack: toll",
  attack: "Three blows. The third spends the light",
  dash: "Charge, and push foes into walls",
  stats: {
    ...PLAIN_STATS,
    health: 135,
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
