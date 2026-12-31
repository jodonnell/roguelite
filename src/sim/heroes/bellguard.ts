import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const bellguard: HeroKind = {
  name: "Bellguard",
  blurb: "A bronze bell for a helm, and a big sword. Good at everything.",
  stats: {
    ...PLAIN_STATS,
    health: 110,
    damage: 10,
    reach: 165,
    windup: 5,
    active: 5,
    recovery: 9,
    speed: 9.5,
  },
  weapon: {
    name: "Old Sword",
    blurb: "It has served three bellguards. Long, quick and honest.",
  },
  hand: { strength: 1, tempo: 1, arm: 1 },
}
