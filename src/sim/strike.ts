import { middleOf } from "@/src/sim/body"
import { cutTapes } from "./champions/tapes"
import { type Box, boxOf, type Direction } from "./body"
import { cutWithCraft } from "./craft"
import { bearBounce, isFedUp, shakeOff } from "./foes/fedUp"
import type { Foe } from "./foes/foe"
import { CELL, hasSpikes } from "./grid"
import {
  attackOf,
  blowStats,
  bounce,
  dashOf,
  type Hero,
  isCharged,
  isPlunging,
  swingPhase,
} from "./hero"
import { hasPointed } from "./heroes/knacks/bees/order"
import { hitIn } from "./hits"
import { fillLadle, serveSoup } from "./soup"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { cutShots } from "./stepShots"
import { throwWeapon } from "./thrown"
import { show } from "./tricks/around"
import { heave } from "./tricks/heels"

/** A swing also gets what is close behind the hand. */
const SWING_BEHIND = 20
/** Jars and chests as near as this are hit too, as a swing carries the hero ahead. */
const SWING_AROUND = 24
/** What goes up hits what is so far behind the line it goes along, and ahead of it. */
const HIGH_BEHIND = 46
const HIGH_AHEAD = 80
/** Everybody gets whoever stands on the next ledge, and that is 3 cells up. */
const LEAST_HIGH = 2.25 * CELL
const AIMED_HIGH = 1.5 * CELL
/** A plunge hits what is this near to the feet. */
const PLUNGE_UNDER = 36
const PLUNGE_ASIDE = 18
/** What a landing takes, as a part of what the plunge does. */
const SLAM_PART = 0.6
const SLAM_HEIGHT = 70
/** At this part of its reach a bell clapper has its ball. */
const TOLL_AT = 0.75
/** What goes up throws a foe up, and hardly away. */
const HIGH_PUSH = 0.3
/** A hit holds the hero up in the air. */
const AIR_LIFT = 3

/** How far over the middle of the hero a blow gets that goes up. */
export const highReach = (stats: Stats) =>
  // Where a light is thrown, whoever is on the next ledge is for that.
  attackOf(stats)?.aims
    ? Math.min(stats.reach, AIMED_HIGH)
    : Math.max(stats.reach, LEAST_HIGH)

/** Where the weapon hits now, if it does. */
export const swingBox = (hero: Hero, usual: Stats): Box | null => {
  const stats = blowStats(hero, usual)
  const isElsewhere = stats.isThrown || stats.isLoose
  if (isElsewhere && !stats.isByBody) return null
  if (swingPhase(hero, stats) !== "active") return null
  if (hero.isHigh) {
    const middle = hero.y - hero.height / 2
    const front = hero.x + hero.facing * HIGH_AHEAD
    const back = hero.x - hero.facing * HIGH_BEHIND
    return {
      left: Math.min(front, back),
      right: Math.max(front, back),
      top: middle - highReach(stats),
      bottom: middle,
    }
  }
  const front = hero.x + hero.facing * stats.reach
  const isAround = stats.allRound || isCharged(hero, stats)
  const behind = isAround ? stats.reach : SWING_BEHIND
  const back = hero.x - hero.facing * behind
  return {
    left: Math.min(front, back),
    right: Math.max(front, back),
    top: hero.y - hero.height - stats.over,
    bottom: hero.y + (hero.isGrounded && !hero.tilt ? 0 : stats.under),
  }
}

/** How much harder a hit is for those that went before it. */
const angerOf = ({ hero, stats }: Run) => 1 + stats.streakDamage * hero.streak

/** Where a plunge hits. */
export const plungeBox = (hero: Hero): Box => {
  const { left, right, bottom } = boxOf(hero)
  return {
    left: left - PLUNGE_ASIDE,
    right: right + PLUNGE_ASIDE,
    top: bottom - PLUNGE_ASIDE,
    bottom: bottom + PLUNGE_UNDER,
  }
}

const plunge = (run: Run) => {
  const { hero, events } = run
  const stats = blowStats(hero, run.stats)
  const { left, right } = boxOf(hero)
  const under = plungeBox(hero)
  const { grid } = run.rooms[run.at]
  const isOnSpikes = hasSpikes(grid, left, right, under.bottom)
  const damageTo = () => stats.damage * stats.plunge * angerOf(run)
  const before = [...hero.struck]
  const isNew = ({ id }: Foe) =>
    hero.struck.includes(id) && !before.includes(id)
  if (hitIn(run, under, damageTo, { kind: "plunge" }) || isOnSpikes) {
    bounce(hero, stats, events)
    for (const foe of run.rooms[run.at].foes) {
      if (isNew(foe) && !isFedUp(foe)) bearBounce(foe, run)
    }
    return
  }
  const shaker = run.rooms[run.at].foes.find(
    (foe) => isNew(foe) && isFedUp(foe) && foe.safeSteps === 0,
  )
  if (shaker) shakeOff(shaker, run)
}

/** To both sides, whichever way the hero looks. */
export const awayFrom =
  ({ x }: Hero) =>
  (foe: Foe): Direction =>
    foe.x < x ? -1 : 1

/** Hits what stands near where a plunge has landed. */
const slam = (run: Run) => {
  const { x, y } = run.hero
  const { slamReach, damage, plunge: part } = blowStats(run.hero, run.stats)
  const around: Box = {
    left: x - slamReach,
    right: x + slamReach,
    top: y - SLAM_HEIGHT,
    bottom: y,
  }
  hitIn(run, around, () => damage * part * SLAM_PART, {
    kind: "slam",
    wayTo: awayFrom(run.hero),
  })
  heave(run)
}

/** Whether a swing meets a foe with the tip of the weapon. */
const isAtTip = ({ hero, stats: usual }: Run, foe: Foe): boolean => {
  const stats = blowStats(hero, usual)
  // Nobody can step back from who is overhead, so all of that is for the tip.
  if (hero.isHigh) return foe.y <= hero.y - hero.height
  const gap = Math.abs(foe.x - hero.x) - foe.width / 2
  return gap >= stats.reach * stats.tipFrom
}

/** What a swing takes at its best, by all that went before it. */
export const powerOf = (run: Run): number => {
  const { hero } = run
  const stats = blowStats(hero, run.stats)
  const held = hero.charge / Math.max(1, stats.chargeSteps)
  return stats.damage * angerOf(run) * (1 + (stats.chargeDamage - 1) * held)
}

/** What it takes from a foe, by where it meets it. */
const swingDamage = (run: Run, foe: Foe): number =>
  powerOf(run) *
  (isAtTip(run, foe) ? 1 : blowStats(run.hero, run.stats).nearDamage)

/** Hits whatever the hero's weapon is on. */
export const strike = (run: Run) => {
  const { hero } = run
  const stats = blowStats(hero, run.stats)
  if (hero.move === "dash") dashOf(stats)?.strike?.(run)
  if (isPlunging(hero)) plunge(run)
  if (hero.hasSlammed && stats.slamReach > 0) slam(run)
  const isFirstCut = hero.move === "swing" && hero.moveSteps === stats.windup
  if (isFirstCut) {
    if (stats.isThrown) throwWeapon(run)
    else if (stats.allRound && !hero.isHigh) {
      show(run, "nimbleWrists", "round", middleOf(hero), stats.reach)
    }
    serveSoup(run)
    attackOf(stats)?.strike?.(run)
    cutWithCraft(run)
    if (isCharged(hero, stats)) {
      // Where the ball comes down.
      const far = stats.reach * TOLL_AT
      const at = hero.isHigh
        ? { x: hero.x, y: middleOf(hero).y - far }
        : { x: hero.x + hero.facing * far, y: hero.y }
      run.events.push({ type: "toll", ...at })
    }
  }
  if (hasPointed(run)) serveSoup(run)
  const { stretch } = run.finds
  const box = swingBox(hero, { ...stats, reach: stats.reach * stretch })
  if (!box) return
  cutShots(run, box)
  cutTapes(run, box)
  const damageTo = (foe: Foe) => swingDamage(run, foe)
  const { isHigh } = hero
  const isAround = isHigh || stats.allRound || isCharged(hero, stats)
  const wayTo = isAround ? awayFrom(hero) : undefined
  const pushTo = (foe: Foe) => {
    if (isAtTip(run, foe)) hero.isQuick = true
    const push = stats.push * (isAtTip(run, foe) ? 1 : stats.nearPush)
    return isHigh ? push * HIGH_PUSH : push
  }
  // Whoever stands in a chest means to hit it, whichever part of it is behind.
  const body = boxOf(hero)
  const propsIn = {
    ...body,
    left: body.left - SWING_AROUND,
    right: body.right + SWING_AROUND,
  }
  // But what goes up means nothing that stands on the floor.
  const how = {
    kind: "swing",
    wayTo,
    pushTo,
    propsIn: isHigh ? box : propsIn,
    isHigh,
  } as const
  if (!hitIn(run, box, damageTo, how)) return
  fillLadle(run, 1)
  // Nor does it throw the hero back, or hold it up.
  if (isHigh) return
  if (hero.isGrounded) hero.vx = -hero.facing * stats.recoil
  else hero.vy = Math.min(hero.vy, -AIR_LIFT)
}
