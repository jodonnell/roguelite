import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const beekeeper: HeroKind = {
  name: "Beekeeper",
  blurb: "Dabs honey on enemies, and her bees fall on them.",
  knack: "Throw the stung enemy. A heavy one is stung by all at once",
  attack:
    "Honey on an enemy: bees sting it. Three that settle on you block a hit",
  dash: "Hold, and bees carry you",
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
    beeDamage: 1.6,
    beeRest: 14,
  },
  weapon: {
    name: "Honey Dipper",
    blurb: "Light and sticky. The bees do the hard part.",
  },
}
