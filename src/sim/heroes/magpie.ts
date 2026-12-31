import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const magpie: HeroKind = {
  name: "Magpie Thief",
  blurb: "Robs foes of their tricks, and throws them. Clings to walls. Frail.",
  knack: "Rob who is near, or throw what you took",
  stats: {
    ...PLAIN_STATS,
    health: 80,
    speed: 11.5,
    weight: 0.8,
    damage: 5,
    push: 0.55,
    cuts: 2,
    plunge: 1.8,
    bounce: 19,
    goldShare: 1.35,
    clings: true,
    reach: 128,
    windup: 2,
    active: 6,
    recovery: 5,
  },
  weapon: {
    name: "Two Knives",
    blurb: "One for each hand, and both are quick.",
  },
  hand: { strength: 0.65, tempo: 0.6, arm: 1 },
}
