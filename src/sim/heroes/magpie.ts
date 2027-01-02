import { PLAIN_STATS } from "@/src/sim/stats"
import type { HeroKind } from "./hero"

export const magpie: HeroKind = {
  name: "Magpie Thief",
  blurb: "Steals attacks, and throws them back.",
  knack:
    "Throw it back: it finds its owner. With nothing to throw, rob whoever is near",
  attack: "Hold to stab: 4 times the damage from behind or above",
  dash: "Dash through an attacking enemy or a shot to steal the attack",
  stats: {
    ...PLAIN_STATS,
    health: 56,
    speed: 12.5,
    airControl: 1.5,
    weight: 0.7,
    // Little by itself. See `knacks/marks.ts` for when it is more.
    damage: 1.7,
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
    blurb: "Tiny and quick. Never use them where anybody can see it.",
  },
}
