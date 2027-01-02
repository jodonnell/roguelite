import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const beekeeper: HeroKind = {
  name: "Beekeeper",
  blurb: "Puts honey on enemies, and her bees sting them.",
  knack: "Throw the stung enemy. Or call the bees back",
  attack: "Put honey on enemies: bees sting them. Three bees with you hit back",
  dash: "Hold, and the bees with you carry you",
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
    beeDamage: 2,
    beeRest: 14,
  },
  weapon: {
    name: "Honey Dipper",
    blurb: "Light and sticky. The bees do the hard part.",
  },
}
