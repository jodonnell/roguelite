import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const angler: HeroKind = {
  name: "Moat Angler",
  blurb: "The fuller its boat, the harder it throws.",
  knack: "Hold to fish. Tap to scoop up an enemy, or to swap your catch",
  attack: "Flip an enemy onto the boat. Press again to throw it",
  dash: "Dive, and come up under an enemy",
  stats: {
    ...PLAIN_STATS,
    leisure: 1.15,
    health: 72,
    // A small boat hides nobody, and whoever fishes well is hardly ever hit.
    tender: 1.25,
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
