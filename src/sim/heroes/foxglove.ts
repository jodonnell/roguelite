import type { HeroKind } from "./hero"

export const foxglove: HeroKind = {
  name: "Foxglove Witch",
  blurb: "Keeps fireflies in her staff, and sends them out. Frail.",
  stats: {
    health: 70,
    speed: 9.5,
    weight: 0.9,
    damage: 7,
    push: 0.8,
    cuts: 1,
    plunge: 1.2,
    bounce: 18,
    goldShare: 1,
    reach: 150,
    windup: 5,
    active: 4,
    recovery: 10,
    fireflies: 1,
    fireflyDamage: 11,
    fireflyRest: 34,
    airJumps: 0,
    dashes: 0,
    floatSpeed: null,
    goldDropped: 0,
    moths: 0,
  },
}
