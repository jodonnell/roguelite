import { type Box, boxOf, type Direction } from "./body"
import type { Foe } from "./foes/foe"
import { hasSpikes } from "./grid"
import { bounce, type Hero, isCharged, isPlunging, swingPhase } from "./hero"
import { hitIn } from "./hits"
import { fillLadle, serveSoup } from "./soup"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { cutShots } from "./stepShots"
import { throwWeapon } from "./thrown"

/** A swing also gets what is close behind the hand. */
const SWING_BEHIND = 20
/** And in the air, what is a little under the feet. */
const SWING_UNDER = 30
/** A plunge hits what is this near to the feet. */
const PLUNGE_UNDER = 36
const PLUNGE_ASIDE = 18
/** What a landing takes, as a part of what the plunge does. */
const SLAM_PART = 0.6
const SLAM_HEIGHT = 70
/** A hit holds the hero up in the air. */
const AIR_LIFT = 3

/** Where the weapon hits now, if it does. */
const swingBox = (hero: Hero, stats: Stats): Box | null => {
  if (stats.isThrown || swingPhase(hero, stats) !== "active") return null
  const front = hero.x + hero.facing * stats.reach
  const behind = isCharged(hero, stats) ? stats.reach : SWING_BEHIND
  const back = hero.x - hero.facing * behind
  return {
    left: Math.min(front, back),
    right: Math.max(front, back),
    top: hero.y - hero.height - stats.over,
    bottom: hero.y + (hero.isGrounded ? 0 : SWING_UNDER),
  }
}

/** How much harder a hit is for those that went before it. */
const angerOf = ({ hero, stats }: Run) => 1 + stats.streakDamage * hero.streak

const plunge = (run: Run) => {
  const { hero, stats, events } = run
  const { left, right, bottom } = boxOf(hero)
  const under: Box = {
    left: left - PLUNGE_ASIDE,
    right: right + PLUNGE_ASIDE,
    top: bottom - PLUNGE_ASIDE,
    bottom: bottom + PLUNGE_UNDER,
  }
  const { grid } = run.rooms[run.at]
  const isOnSpikes = hasSpikes(grid, left, right, under.bottom)
  if (
    hitIn(run, under, () => stats.damage * stats.plunge * angerOf(run)) ||
    isOnSpikes
  ) {
    bounce(hero, stats, events)
  }
}

/** To both sides, whichever way the hero looks. */
const awayFrom =
  ({ x }: Hero) =>
  (foe: Foe): Direction =>
    foe.x < x ? -1 : 1

/** Hits what stands near where a plunge has landed. */
const slam = (run: Run) => {
  const { x, y } = run.hero
  const { slamReach, damage, plunge: part } = run.stats
  const around: Box = {
    left: x - slamReach,
    right: x + slamReach,
    top: y - SLAM_HEIGHT,
    bottom: y,
  }
  hitIn(run, around, () => damage * part * SLAM_PART, {
    wayTo: awayFrom(run.hero),
  })
}

/** What a swing takes from a foe, by where it meets it. */
const swingDamage = (run: Run, foe: Foe): number => {
  const { hero, stats } = run
  const gap = Math.abs(foe.x - hero.x) - foe.width / 2
  const isAtTip = gap >= stats.reach * stats.tipFrom
  const held = hero.charge / Math.max(1, stats.chargeSteps)
  return (
    stats.damage *
    (isAtTip ? 1 : stats.nearDamage) *
    angerOf(run) *
    (1 + (stats.chargeDamage - 1) * held)
  )
}

/** Hits whatever the hero's weapon is on. */
export const strike = (run: Run) => {
  const { hero, stats } = run
  if (isPlunging(hero)) plunge(run)
  if (hero.hasSlammed && stats.slamReach > 0) slam(run)
  const isFirstCut = hero.move === "swing" && hero.moveSteps === stats.windup
  if (isFirstCut) {
    if (stats.isThrown) throwWeapon(run)
    serveSoup(run)
    if (isCharged(hero, stats)) {
      run.events.push({ type: "toll", x: hero.x, y: hero.y })
    }
  }
  const box = swingBox(hero, stats)
  if (box) cutShots(run, box)
  if (!box) return
  const damageTo = (foe: Foe) => swingDamage(run, foe)
  const wayTo = isCharged(hero, stats) ? awayFrom(hero) : undefined
  if (!hitIn(run, box, damageTo, { wayTo })) return
  fillLadle(run, 1)
  if (hero.isGrounded) hero.vx = -hero.facing * stats.recoil
  else hero.vy = Math.min(hero.vy, -AIR_LIFT)
}
