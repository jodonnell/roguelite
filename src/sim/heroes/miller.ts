import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const miller: HeroKind = {
  name: "Miller",
  blurb: "Fills the air with flour and sets it off. His stone is hard to stop.",
  knack: "Throw flour, then hit it",
  stats: {
    ...PLAIN_STATS,
    health: 130,
    speed: 7.8,
    weight: 1.8,
    damage: 20,
    push: 1.7,
    plunge: 1.4,
    bounce: 16,
    reach: 178,
    windup: 13,
    active: 6,
    recovery: 14,
  },
  weapon: {
    name: "Millstone",
    blurb: "It takes a while. Then it takes the wall as well.",
  },
  hand: { strength: 1.65, tempo: 1.45, arm: 1.05 },
}
