import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const angler: HeroKind = {
  name: "Moat Angler",
  blurb:
    "Wears a boat, and hooks foes. What is caught is thrown at the others.",
  stats: {
    ...PLAIN_STATS,
    health: 100,
    speed: 9.2,
    weight: 0.85,
    damage: 9,
    push: 0.8,
    reach: 180,
    windup: 6,
    active: 4,
    recovery: 10,
  },
  weapon: {
    name: "Oar",
    blurb: "It never got the boat anywhere, but it lands.",
  },
  hand: { strength: 0.9, tempo: 0.9, arm: 1 },
}
