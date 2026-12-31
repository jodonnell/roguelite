import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const beekeeper: HeroKind = {
  name: "Beekeeper",
  blurb:
    "Her bees sting what her dipper hits. Spell: they fly home, through all in their way.",
  knack: "Call the bees home, through your foes",
  stats: {
    ...PLAIN_STATS,
    health: 100,
    speed: 9.8,
    weight: 0.95,
    damage: 6,
    push: 0.7,
    reach: 152,
    windup: 5,
    active: 5,
    recovery: 8,
    bees: 5,
    beeDamage: 1.7,
  },
  weapon: {
    name: "Honey Dipper",
    blurb: "Light and sticky. It hits no harder than a bee does.",
  },
  hand: { strength: 0.75, tempo: 0.9, arm: 1 },
}
