import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const warhorse: HeroKind = {
  name: "War Horse",
  blurb: "Gallops through enemies, and tramples the rest.",
  knack: "Gallop. Press again to go faster, and at full speed to stop",
  attack: "Kick off from an enemy. Leap over one to trample it",
  dash: "Hop back. At a gallop: turn round",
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
}
