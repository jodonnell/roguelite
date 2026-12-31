import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const magpie: HeroKind = {
  name: "Magpie Thief",
  blurb:
    "An acrobat, and very frail. Its knives bite from behind, from above and after a dash through a foe.",
  knack: "Rob who is near, or throw what you took",
  attack: "Hold to stab, best from behind",
  dash: "Dash through foes, to mark them",
  stats: {
    ...PLAIN_STATS,
    health: 55,
    speed: 12.5,
    airControl: 1.5,
    weight: 0.7,
    // Little by itself. See `knacks/marks.ts` for when it is more.
    damage: 2,
    edge: 4,
    push: 0.3,
    cuts: 2,
    lunge: 5,
    recoil: 1,
    hitFreeze: 2,
    ownAttack: "magpie",
    ownDash: "magpie",
    airJumps: 1,
    dashSpeed: 26,
    dashSteps: 10,
    dashRest: 28,
    wallRun: 26,
    plunge: 1.8,
    bounce: 19,
    goldShare: 1.35,
    clings: true,
    reach: 128,
    windup: 2,
    active: 4,
    recovery: 4,
  },
  weapon: {
    name: "Two Knives",
    blurb: "Tiny and quick. Never use them where a foe can see it.",
  },
  // From behind all of it hits as hard as with anybody else, and harder.
  hand: { strength: 0.35, tempo: 0.6, arm: 1 },
}
