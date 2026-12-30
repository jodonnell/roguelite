import type { HeroKind } from "./hero"

export const miller: HeroKind = {
  name: "Miller",
  blurb: "Swings a millstone on a stick. Slow, heavy and hard to fell.",
  stats: {
    health: 150,
    speed: 7.8,
    weight: 1.8,
    damage: 20,
    push: 1.7,
    cuts: 1,
    plunge: 1.4,
    bounce: 16,
    goldShare: 1,
    reach: 178,
    windup: 13,
    active: 6,
    recovery: 14,
    fireflies: 0,
    fireflyDamage: 0,
    fireflyRest: 0,
    airJumps: 0,
    dashes: 0,
    floatSpeed: null,
    goldDropped: 0,
    moths: 0,
  },
}
