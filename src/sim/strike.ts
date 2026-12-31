import { type Box, boxOf, type Direction, overlaps } from "./body"
import type { Foe } from "./foes/foe"
import { hasSpikes } from "./grid"
import { bounce, type Hero, isPlunging, swingPhase } from "./hero"
import { hurtFoe } from "./hurt"
import { spillCake, spillGold } from "./loot"
import { boxOfProp, type Prop, PROPS } from "./props"
import { draw } from "./random"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { boxesOf } from "./stepFoes"
import { strikeFurniture } from "./stepFurniture"
import { cutShots } from "./stepShots"
import { hitTraps } from "./stepTraps"

/** A swing also gets what is just over the head, and close behind the hand. */
const SWING_OVER = 50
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
/** A hit pushes the hero back a little, or holds it up in the air. */
const RECOIL = 4
const AIR_LIFT = 3

/** Where the weapon hits now, if it does. */
export const swingBox = (hero: Hero, stats: Stats): Box | null => {
  if (swingPhase(hero, stats) !== "active") return null
  const front = hero.x + hero.facing * stats.reach
  const back = hero.x - hero.facing * SWING_BEHIND
  return {
    left: Math.min(front, back),
    right: Math.max(front, back),
    top: hero.y - hero.height - SWING_OVER,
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
  damage: number,
  wayTo: (foe: Foe) => Direction = () => run.hero.facing,
): boolean => {
  const { hero } = run
  const { foes, props } = run.rooms[run.at]
  const isMet = (id: number, boxes: readonly Box[]) =>
    !hero.struck.includes(id) && boxes.some((other) => overlaps(box, other))
  const foesMet = foes.filter((foe) => isMet(foe.id, boxesOf(foe)))
  const propsMet = props.filter((prop) => isMet(prop.id, [boxOfProp(prop)]))
  for (const foe of foesMet) {
    hero.struck.push(foe.id)
    hurtFoe(run, foe, damage, wayTo(foe))
  }
  for (const prop of propsMet) {
    hero.struck.push(prop.id)
    hitProp(run, prop)
  }
  const hasStruck = strikeFurniture(run, box)
  const isPlunge = isPlunging(hero)
  const isFelt = hitTraps(run, box, { direction: hero.facing, isPlunge })
  return foesMet.length + propsMet.length > 0 || hasStruck || isFelt
}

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
  const { hero, stats, events } = run
  const { left, right } = boxOf(hero)
  const under = plungeBox(hero)
  const { grid } = run.rooms[run.at]
  const isOnSpikes = hasSpikes(grid, left, right, under.bottom)
  if (hitIn(run, under, stats.damage * stats.plunge) || isOnSpikes) {
    bounce(hero, stats, events)
    for (const foe of run.rooms[run.at].foes) {
      if (hero.struck.includes(foe.id)) foe.bounces += 1
    }
  }
}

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
  // It goes out to both sides, whichever way the hero looks.
  hitIn(run, around, damage * part * SLAM_PART, (foe) => (foe.x < x ? -1 : 1))
}

/** Hits whatever the hero's weapon is on. */
export const strike = (run: Run) => {
  const { hero, stats } = run
  if (isPlunging(hero)) plunge(run)
  if (hero.hasSlammed && stats.slamReach > 0) slam(run)
  const box = swingBox(hero, stats)
  if (box) cutShots(run, box)
  if (!box || !hitIn(run, box, stats.damage)) return
  if (hero.isGrounded) hero.vx = -hero.facing * RECOIL
  else hero.vy = Math.min(hero.vy, -AIR_LIFT)
}
