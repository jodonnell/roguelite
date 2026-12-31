import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const angler: HeroKind = {
  name: "Moat Angler",
  blurb: "Flips foes onto a boat, and throws them.",
  knack: "Scoop up who is near, or hold it to fish",
  attack: "Once to flip something onto the boat, once more to throw it",
  dash: "Dive, and come up under a foe",
  stats: {
    ...PLAIN_STATS,
    health: 78,
    // There is little to him under the coat.
    harm: 1.1,
    speed: 9.8,
    weight: 0.6,
    damage: 7,
    push: 0.8,
    // The boat catches the air.
    airControl: 1.15,
    gravity: 0.9,
    fallSpeed: 15,
    dashRest: 30,
    reach: 180,
    ownAttack: "angler",
    ownDash: "angler",
    windup: 6,
    active: 4,
    recovery: 10,
  },
  weapon: {
    name: "Oar",
    blurb: "It never got the boat anywhere, but it lands.",
  },
  hand: { strength: 0.9, tempo: 0.9, arm: 1 },
}
