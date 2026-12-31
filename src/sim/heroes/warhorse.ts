import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const warhorse: HeroKind = {
  name: "War Horse",
  blurb:
    "Its knight ran away, so it took the lance. Needs a run-up, and then nothing stops it.",
  stats: {
    ...PLAIN_STATS,
    health: 120,
    speed: 8.8,
    weight: 1.5,
    damage: 8,
    push: 1.2,
    bounce: 17,
    reach: 195,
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
