import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const grandmother: HeroKind = {
  name: "Grandmother",
  blurb: "Strikes with the tip, and steps away.",
  knack: "Sew two together, then tug: they crash",
  attack: "Lunge: hit with the tip",
  dash: "Step back, then strike back",
  stats: {
    ...PLAIN_STATS,
    health: 85,
    // She has had worse.
    tender: 0.9,
    speed: 7.5,
    // It just gets her up 3 cells. For more there is her thread.
    jumpSpeed: 20.7,
    airControl: 0.8,
    ownDash: "grandmother",
    dashSpeed: 21,
    dashSteps: 10,
    dashRest: 42,
    ownAttack: "grandmother",
    weight: 0.9,
    // What the blade takes. The tip takes three times that. See `styles/`.
    damage: 6,
    push: 0.9,
    plunge: 1.3,
    bounce: 20,
    reach: 240,
    windup: 4,
    active: 5,
    recovery: 8,
  },
  weapon: {
    name: "Rapier",
    blurb: "Farther than anyone expects of her.",
  },
  // The tip takes three times that with whatever she holds.
  hand: { strength: 0.4, tempo: 1, arm: 1.2 },
}
