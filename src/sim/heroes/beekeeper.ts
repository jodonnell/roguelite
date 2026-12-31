import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const beekeeper: HeroKind = {
  name: "Beekeeper",
  blurb:
    "Her dipper only points: her bees sting, guard and carry. Those that are out can't guard.",
  knack: "Lift the foe that is stung, and fling it. Or call the bees home",
  attack: "Send a bee at whom you point at. Hold it for more",
  dash: "Hold it, and the bees at home carry you",
  stats: {
    ...PLAIN_STATS,
    health: 80,
    speed: 8.6,
    gravity: 0.85,
    fallSpeed: 17,
    weight: 0.8,
    damage: 2,
    push: 0.3,
    reach: 152,
    windup: 4,
    active: 5,
    recovery: 6,
    repeats: true,
    bees: 5,
    beeDamage: 2.5,
  },
  weapon: {
    name: "Honey Dipper",
    blurb: "Light and sticky. The bees do the hard part.",
  },
  hand: { strength: 0.75, tempo: 0.9, arm: 1 },
}
