import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const warhorse: HeroKind = {
  name: "War Horse",
  blurb: "Gallops, leaps, and tramples them all.",
  knack: "Rear, gallop, full tilt, and stamp to a stop",
  attack: "Kick yourself off a foe. Leaping over one tramples it",
  dash: "Hop back, or wheel round at a gallop",
  stats: {
    ...PLAIN_STATS,
    health: 160,
    // It is a large thing to hit.
    tender: 1.25,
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
