import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const foxglove: HeroKind = {
  name: "Foxglove Witch",
  blurb:
    "Plants foxgloves, and sends her fireflies from one to the next. Frail.",
  knack: "Plant, or hold to change places",
  stats: {
    ...PLAIN_STATS,
    health: 95,
    speed: 9.5,
    weight: 0.9,
    damage: 7,
    push: 0.8,
    reach: 150,
    windup: 5,
    active: 4,
    recovery: 10,
    // Her staff holds her up like a parasol, as long as jump is held.
    floatSpeed: 10,
    fireflyDamage: 9,
    fireflyRest: 10,
    casts: 2,
  },
  weapon: {
    name: "Lantern Staff",
    blurb: "A light at the end of a staff. The fireflies like it.",
  },
  hand: { strength: 0.8, tempo: 0.85, arm: 1 },
}
