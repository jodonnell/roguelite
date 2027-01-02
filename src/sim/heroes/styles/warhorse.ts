import {
  blowStats,
  goesDown,
  goesHigh,
  isAsked,
  startBlow,
  startMove,
  startPlunge,
  swingPhase,
} from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { fallsByKnack } from "./steeredByKnack"
import type { Moving, Style } from "./style"

/*
 * All it wants is to run. The lance is for a gallop alone. At a stand it turns its
 * back on whoever is there and kicks, and that throws it off the other way, with most
 * of a run-up behind it: so it is away, wheels round, and comes back.
 */

/** How far the hooves get. The lance is longer, but is no use from so near. */
const KICK_REACH = 150
const KICK_WINDUP = 1.3
/** What of a run-up a kick is worth, in steps, and for how long it runs by itself. */
const HEAD_START = 30
const BOLTS_FOR = 12
const OFF_SPEED = 1.35
/** So far to each side it stamps, where it comes down. */
const STAMP_REACH = 135

const kickOf = ({ damage, push, windup, steadiness }: Stats) => ({
  // It is the hooves that hit, whatever else flies off.
  isByBody: true,
  reach: KICK_REACH,
  tipFrom: 0,
  damage: damage * 1.3,
  push: push * 1.5,
  windup: Math.round(windup * KICK_WINDUP),
  steadiness: Math.max(steadiness, 0.35),
  lunge: 0,
  // It takes a run-up to get off the ground.
  vault: 0,
})

/** Whether it kicks just now, with its back to whoever is there. */
export const isKicking = ({ hero, stats }: Pick<Run, "hero" | "stats">) =>
  stats.ownAttack === "warhorse" &&
  hero.move === "swing" &&
  !!hero.blow?.isByBody

const tell = ({ hero, events }: Moving, what: string, force: number) => {
  const { x, y } = hero
  events.push({ type: "knack", hero: "warhorse", what, force, x, y })
}

const press = (now: Moving) => {
  const { hero, stats } = now
  if (!isAsked(now) || hero.move !== "free") return
  const { knack } = hero
  const isGalloping = knack?.of === "warhorse" && knack.phase === "gallop"
  if (goesDown(now)) {
    startPlunge(now, { slamReach: STAMP_REACH + stats.slamReach })
    return
  }
  // With its hind legs it can't get up there: for that there is the lance.
  startBlow(now, isGalloping || goesHigh(hero) ? null : kickOf(stats))
  if (isKicking(now)) tell(now, "turn", 0)
}

/** Whoever is kicked is what it pushes itself off. */
const pushOff = (now: Moving) => {
  const { hero, stats } = now
  const { knack } = hero
  // Up came a little after attack.
  const isDrawn = swingPhase(hero, stats) === "windup"
  if (isDrawn && hero.held.up && !hero.isHigh) {
    Object.assign(hero, { isHigh: true, blow: null })
  }
  if (knack?.of !== "warhorse" || knack.kicked !== hero.swings) return
  if (swingPhase(hero, blowStats(hero, stats)) !== "recovery") return
  knack.kicked = 0
  knack.runUp = HEAD_START
  knack.bolting = BOLTS_FOR
  knack.boltFrom = Number(hero.held.right) - Number(hero.held.left)
  startMove(hero, "free")
  hero.facing = hero.facing > 0 ? -1 : 1
  hero.vx = hero.facing * stats.speed * OFF_SPEED
  tell(now, "off", 0.15)
}

export const warhorse: Style = {
  attack: { press, during: pushOff, needsNoWeapon: true },
  dash: fallsByKnack.dash,
}
