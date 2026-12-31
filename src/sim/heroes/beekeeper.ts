import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const beekeeper: HeroKind = {
  name: "Beekeeper",
  blurb:
    "Her bees sting what her dipper hits. Then they lift it, and she flings it at the rest.",
  knack: "Have the bees lift a stung foe, or you. Let go to fling it",
  stats: {
    ...PLAIN_STATS,
    health: 110,
    speed: 9.8,
    weight: 0.95,
    damage: 7,
    push: 0.7,
    reach: 152,
    windup: 5,
    active: 5,
    recovery: 8,
    bees: 5,
    beeDamage: 2.2,
  },
  weapon: {
    name: "Honey Dipper",
    blurb: "Light and sticky. The bees do the hard part.",
  },
  hand: { strength: 0.75, tempo: 0.9, arm: 1 },
}
