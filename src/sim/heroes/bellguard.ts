import type { HeroKind } from "./hero"

export const bellguard: HeroKind = {
  name: "Bellguard",
  blurb: "A bronze bell for a helm, and a big sword. Good at everything.",
  stats: {
    health: 100,
    weight: 1,
    damage: 10,
    push: 1,
    cuts: 1,
    plunge: 1.2,
    bounce: 18,
    goldShare: 1,
    reach: 165,
    windup: 5,
    active: 5,
    recovery: 9,
    speed: 9.5,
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
