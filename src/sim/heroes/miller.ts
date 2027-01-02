import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const miller: HeroKind = {
  name: "Miller",
  blurb: "Rolls up, and smashes so hard that the floor shakes.",
  knack: "Throw flour, and smash the cloud: it explodes. Hold to spin",
  attack: "Hold, and let go to smash. Tap to push flour ahead",
  dash: "Roll up to them. Attack out of it to smash",
  stats: {
    ...PLAIN_STATS,
    leisure: 1.3,
    health: 200,
    // He rolls into the thick of it, and so much flour is soft.
    tender: 0.9,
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
    dashRest: 50,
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
}
