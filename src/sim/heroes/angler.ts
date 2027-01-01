import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const angler: HeroKind = {
  name: "Moat Angler",
  blurb: "Flips foes onto a boat, and throws them.",
  knack: "Hold it to fish. Tap it to scoop up a foe, or to change your catch",
  attack: "Once to flip something onto the boat, once more to throw it",
  dash: "Dive, and come up under a foe",
  stats: {
    ...PLAIN_STATS,
    leisure: 1.15,
    health: 72,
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
}
