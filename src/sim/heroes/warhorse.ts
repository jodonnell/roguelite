import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const warhorse: HeroKind = {
  name: "War Horse",
  blurb: "All it wants is to run. Ride them down, wheel round, and come again.",
  knack: "Rear up into a gallop, or on to full tilt",
  attack: "Kick yourself off a foe, or strike with all of a gallop",
  dash: "Hop back, or wheel round at a gallop",
  stats: {
    ...PLAIN_STATS,
    health: 160,
    speed: 7.2,
    weight: 2.4,
    damage: 10,
    push: 2.3,
    bounce: 17,
    // It is heavy: it steers badly in the air, and comes down hard.
    airControl: 0.85,
    fallSpeed: 28,
    dashRest: 28,
    reach: 195,
    ownAttack: "warhorse",
    ownDash: "warhorse",
    windup: 9,
    active: 4,
    recovery: 12,
  },
  weapon: {
    name: "The Knight's Lance",
    blurb: "Longer than the knight was brave.",
  },
  hand: { strength: 1.1, tempo: 1.2, arm: 1.1 },
}
