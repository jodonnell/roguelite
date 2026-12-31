import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const miller: HeroKind = {
  name: "Miller",
  blurb: "Winds up a blow that shakes the floor.",
  knack: "Throw flour, and smash the cloud to blow it up. Hold to spin",
  attack: "Tap to shove flour ahead. Hold, and let go to smash",
  dash: "Roll, or hold to roll on",
  stats: {
    ...PLAIN_STATS,
    health: 200,
    // So much flour is soft.
    tender: 0.75,
    speed: 6.8,
    weight: 2.4,
    poise: 12,
    // It just gets him up 3 cells, as he has to be. Then he comes down like a stone.
    jumpSpeed: 20.7,
    fallSpeed: 27,
    airControl: 0.8,
    ownDash: "miller",
    dashSpeed: 17,
    dashSteps: 24,
    dashRest: 70,
    ownAttack: "miller",
    damage: 20,
    push: 1.7,
    plunge: 1,
    bounce: 16,
    reach: 178,
    windup: 13,
    active: 6,
    recovery: 14,
  },
  weapon: {
    name: "Millstone",
    blurb: "It takes a while. Then it takes the wall as well.",
  },
  hand: { strength: 1.65, tempo: 1.45, arm: 1.05 },
}
