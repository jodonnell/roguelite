import { boxOf, overlaps } from "@/src/sim/body"
import { ceilingAbove, CELL, isStoneAt } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { draw } from "@/src/sim/random"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { usualDamage } from "@/src/sim/stats"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Gift, GiftKind } from "./gift"
import { tellOf } from "./give"

/*
 * Bad luck: now and then a flowerpot falls on somebody. It hangs there for a while
 * first, so that whoever is under it can step aside.
 */

/** From one pot to the next, while there is somebody to fight. */
const EVERY = 330
/** Once in so many times it is the hero's turn. */
const TURN_ODDS = 4
/** For how long it hangs and creaks, and how fast it falls then. */
const HANGS = 54
const GRAVITY = 1.1
const TOP_SPEED = 24
/** So high over the one it is meant for, if the ceiling isn't lower. */
const HIGH = 430
const WIDTH = 50
const HEIGHT = 54
const HARM = 7
/** How many plain blows it is worth to a foe. */
const BLOWS = 2.4

/** Whom the next pot is for: where they are now. */
const aim = (run: Run, isKind: boolean) => {
  const { hero, happenings, rooms, at } = run
  const { foes } = rooms[at]
  const isTurn = !isKind && draw(happenings, TURN_ODDS) === 0
  if (isTurn) return hero
  return foes
    .filter((foe) => isInSight(foe, run) && foe.safeSteps === 0)
    .sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]
}

const hang = (run: Run, gift: Gift, isKind: boolean) => {
  const target = aim(run, isKind)
  if (!target) return
  const { grid } = run.rooms[run.at]
  const head = target.y - target.height
  const top = ceilingAbove(grid, target.x, head) + HEIGHT + 4
  const y = Math.max(top, target.y - HIGH)
  // Under a low ceiling there is no time to see it coming.
  if (head - y < CELL) return
  Object.assign(gift, { x: target.x, y, wasX: target.x, wasY: y })
  Object.assign(gift.counts, { pot: 1, speed: 0 })
  tellOf(run, gift, "windup", { x: gift.x, y })
}

const breakPot = (run: Run, gift: Gift) => {
  Object.assign(gift.counts, { pot: 0, rest: EVERY })
  tellOf(run, gift, "breaks", { x: gift.x, y: gift.y - HEIGHT / 2 })
}

const fall = (run: Run, gift: Gift) => {
  const { counts } = gift
  const { hero, rooms, at, stats } = run
  counts.pot += 1
  if (counts.pot <= HANGS) return
  counts.speed = Math.min(TOP_SPEED, counts.speed + GRAVITY)
  gift.y += counts.speed
  const box = {
    left: gift.x - WIDTH / 2,
    right: gift.x + WIDTH / 2,
    top: gift.wasY - HEIGHT,
    bottom: gift.y,
  }
  const met = rooms[at].foes.find(
    (foe) =>
      foe.safeSteps === 0 && boxesOf(foe).some((one) => overlaps(box, one)),
  )
  if (met) {
    const damage = usualDamage(stats) * stats.cuts * BLOWS
    hurtFoe(run, met, damage, met.x < gift.x ? -1 : 1, { push: 0.4 })
    breakPot(run, gift)
  } else if (overlaps(box, boxOf(hero)) && hurtHero(run, HARM, gift.x)) {
    breakPot(run, gift)
  } else if (isStoneAt(rooms[at].grid, gift.x, gift.y)) {
    gift.y = Math.floor(gift.y / CELL) * CELL
    breakPot(run, gift)
  }
}

const stepPots = (run: Run, gift: Gift, isKind: boolean) => {
  const { counts } = gift
  const isElsewhere = counts.at !== run.at
  if (isElsewhere)
    Object.assign(counts, { at: run.at, pot: 0, rest: EVERY / 2 })
  if (counts.pot > 0) fall(run, gift)
  else if (run.rooms[run.at].foes.length > 0) {
    counts.rest -= 1
    if (counts.rest <= 0) hang(run, gift, isKind)
  }
}

const counts = { at: -1, pot: 0, speed: 0, rest: EVERY }

export const years: GiftKind = {
  title: "Bad Luck Comes Along",
  does: "Flowerpots fall on somebody. Mostly on foes. Look up.",
  counts,
  step: (run, gift) => stepPots(run, gift, false),
}

export const luck: GiftKind = {
  title: "The Bad Luck Has Run Out",
  does: "What is left is only luck. Flowerpots fall on foes, and nobody else.",
  counts,
  step: (run, gift) => stepPots(run, gift, true),
}
