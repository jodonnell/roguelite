import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const foxglove: HeroKind = {
  name: "Foxglove Witch",
  blurb: "Throws light through flowers, which grow where enemies fall.",
  knack: "Plant a flower. Hold to change places with one",
  attack: "Throw a small light. Hold for a large one",
  dash: "Vanish, and appear farther on, or at a flower",
  stats: {
    ...PLAIN_STATS,
    health: 70,
    // She is hardly there when it hits.
    tender: 0.72,
    speed: 9,
    weight: 0.8,
    // She comes down slowly, and most of all under her staff, as under a parasol.
    gravity: 0.9,
    fallSpeed: 18,
    floatSpeed: 5,
    ownAttack: "foxglove",
    ownDash: "foxglove",
    dashSteps: 7,
    dashRest: 46,
    // A push takes most of it, a small light twice as much, and a large one
    // more than five times as much. See `styles/foxglove.ts` and `knacks/garden/lantern.ts`.
    damage: 8,
    plunge: 0.8,
    lunge: 0,
    recoil: 7,
    // As far as she pushes. Her light flies about six times as far.
    reach: 120,
    windup: 3,
    active: 3,
    recovery: 9,
    fireflyDamage: 9,
    fireflyRest: 10,
    casts: 2,
  },
  weapon: {
    name: "Lantern Staff",
    blurb: "Its light fades as it flies. A flower lights it anew.",
  },
}
