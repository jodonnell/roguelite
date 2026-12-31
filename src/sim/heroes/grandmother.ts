import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const grandmother: HeroKind = {
  name: "Grandmother",
  blurb: "She sews foes together on one long thread. Then she tugs.",
  knack: "Throw a needle, then tug",
  stats: {
    ...PLAIN_STATS,
    health: 95,
    speed: 9,
    weight: 0.9,
    damage: 9,
    push: 0.9,
    plunge: 1.3,
    bounce: 20,
    reach: 240,
    windup: 5,
    active: 3,
    recovery: 9,
  },
  weapon: {
    name: "Rapier",
    blurb: "Farther than anyone expects of her.",
  },
  hand: { strength: 0.95, tempo: 1, arm: 1.2 },
}
