import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const beekeeper: HeroKind = {
  name: "Beekeeper",
  blurb:
    "She strikes nobody. Five bees are her sting, her shield and her wings.",
  knack: "Lift the foe that is stung, and fling it. Or call the bees home",
  attack: "Point, and a bee goes. Hold it for more",
  dash: "Hold it, and the bees at home carry you",
  stats: {
    ...PLAIN_STATS,
    health: 64,
    speed: 8.6,
    fallSpeed: 17,
    weight: 0.8,
    damage: 3,
    push: 0.3,
    reach: 152,
    windup: 4,
    active: 5,
    recovery: 8,
    repeats: true,
    ownAttack: "beekeeper",
    ownDash: "beekeeper",
    bees: 5,
    beeDamage: 3.4,
  },
  weapon: {
    name: "Honey Dipper",
    blurb: "Light and sticky. The bees do the hard part.",
  },
  hand: { strength: 0.75, tempo: 0.9, arm: 1 },
}
