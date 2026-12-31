import { type Box, boxOf, type Direction, overlaps } from "./body"
import type { Foe } from "./foes/foe"
import { hasSpikes } from "./grid"
import { bounce, type Hero, isCharged, isPlunging, swingPhase } from "./hero"
import { hurtFoe } from "./hurt"
import { spillCake, spillGold } from "./loot"
import { boxOfProp, type Prop, PROPS } from "./props"
import { draw } from "./random"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { cutShots } from "./stepShots"

/** A swing also gets what is close behind the hand. */
const SWING_BEHIND = 20
/** And in the air, what is a little under the feet. */
const SWING_UNDER = 30
/** A plunge hits what is this near to the feet. */
const PLUNGE_UNDER = 36
const PLUNGE_ASIDE = 18
const PROP_FREEZE = 3
/** What a landing takes, as a part of what the plunge does. */
const SLAM_PART = 0.6
const SLAM_HEIGHT = 70
/** A hit holds the hero up in the air. */
const AIR_LIFT = 3

/** Where the weapon hits now, if it does. */
const swingBox = (hero: Hero, stats: Stats): Box | null => {
  if (swingPhase(hero, stats) !== "active") return null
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

const hitProp = (run: Run, prop: Prop) => {
  const room = run.rooms[run.at]
  const { gold, cakeOdds, height } = PROPS[prop.kind]
  const { x, kind } = prop
  const y = prop.y - height / 2
  prop.hits -= 1
  const isBroken = prop.hits <= 0
  run.freeze = Math.max(run.freeze, PROP_FREEZE)
  run.events.push({ type: "propHit", x, y, prop: kind, isBroken })
  if (!isBroken) return
  room.props = room.props.filter((other) => other !== prop)
  spillGold(run, gold, x, y)
  if (draw(run, cakeOdds) === 0) spillCake(run, x, y)
}

/**
 * Hits what is in a box, each thing only once. Tells whether there was any. Foes
 * are thrown the way that the hero looks, if nothing else is said.
 */
const hitIn = (
  run: Run,
  box: Box,
  damageTo: (foe: Foe) => number,
  wayTo: (foe: Foe) => Direction = () => run.hero.facing,
): boolean => {
  const { hero, stats } = run
  const { foes, props } = run.rooms[run.at]
  const isMet = (id: number, other: Box) =>
    !hero.struck.includes(id) && overlaps(box, other)
  const foesMet = foes.filter((foe) => isMet(foe.id, boxOf(foe)))
  const propsMet = props.filter((prop) => isMet(prop.id, boxOfProp(prop)))
  for (const foe of foesMet) {
    hero.struck.push(foe.id)
    hurtFoe(run, foe, damageTo(foe), wayTo(foe))
  }
  for (const prop of propsMet) {
    hero.struck.push(prop.id)
    hitProp(run, prop)
  }
  if (foesMet.length > 0) {
    hero.streak = Math.min(stats.streakMost, hero.streak + 1)
    hero.streakLeft = stats.streakSteps
  }
  return foesMet.length + propsMet.length > 0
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
  hitIn(run, around, () => damage * part * SLAM_PART, awayFrom(run.hero))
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
  const box = swingBox(hero, stats)
  if (box) cutShots(run, box)
  if (!box) return
  const damageTo = (foe: Foe) => swingDamage(run, foe)
  const wayTo = isCharged(hero, stats) ? awayFrom(hero) : undefined
  if (!hitIn(run, box, damageTo, wayTo)) return
  if (hero.isGrounded) hero.vx = -hero.facing * stats.recoil
  else hero.vy = Math.min(hero.vy, -AIR_LIFT)
}
