import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const foxglove: HeroKind = {
  name: "Foxglove Witch",
  blurb:
    "Plants foxgloves, and sends her fireflies from one to the next. Frail.",
  stats: {
    ...PLAIN_STATS,
    health: 70,
    speed: 9.5,
    weight: 0.9,
    damage: 7,
    push: 0.8,
    reach: 150,
    windup: 5,
    active: 4,
    recovery: 10,
    fireflyDamage: 8,
    fireflyRest: 10,
  },
}
