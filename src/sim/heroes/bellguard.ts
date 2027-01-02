import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const bellguard: HeroKind = {
  name: "Bellguard",
  blurb: "Blocks a hit with his bell, and gives it back.",
  knack: "Duck just before a hit. Your next one gives it back",
  attack: "Three hits in a row. Inside the bell: ring it",
  dash: "Charge, and push enemies into walls",
  stats: {
    ...PLAIN_STATS,
    leisure: 1.2,
    health: 125,
    // The bell takes a part of each hit.
    tender: 0.6,
    damage: 11.5,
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
}
