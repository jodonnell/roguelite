import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const grandmother: HeroKind = {
  name: "Grandmother",
  blurb:
    "Lunges from afar, and steps back from blows. Her thread brings foes to the tip.",
  knack: "Throw a needle, then tug or swing",
  attack: "Lunge: hit with the tip",
  dash: "Step back, then strike back",
  stats: {
    ...PLAIN_STATS,
    health: 85,
    speed: 7.5,
    // It just gets her up 3 cells. For more there is her thread.
    jumpSpeed: 20.7,
    airControl: 0.8,
    ownDash: "grandmother",
    dashSpeed: 21,
    dashSteps: 10,
    dashRest: 32,
    ownAttack: "grandmother",
    weight: 0.9,
    // What the blade takes. The tip takes three times that. See `styles/`.
    damage: 7,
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
  hand: { strength: 0.95, tempo: 1, arm: 1.2 },
}
