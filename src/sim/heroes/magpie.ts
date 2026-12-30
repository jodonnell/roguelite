import type { HeroKind } from "./hero"

export const magpie: HeroKind = {
  name: "Magpie Thief",
  blurb: "Two hooked knives and quick feet. Finds more gold than others.",
  stats: {
    health: 75,
    speed: 11.5,
    weight: 0.8,
    damage: 5,
    push: 0.55,
    cuts: 2,
    plunge: 1.8,
    bounce: 19,
    goldShare: 1.35,
    reach: 128,
    windup: 2,
    active: 6,
    recovery: 5,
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
