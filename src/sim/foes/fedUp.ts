import type { Direction } from "@/src/sim/body"
import { type Hero, startMove } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "./foe"

/*
 * A plunge throws the hero up again, and so one could hop on a lord from the first to
 * the last, over all that it does. So each lord, and each champion, bears a few bounces,
 * and then has had enough: it shakes off whoever comes down on it, until the hero has stood somewhere.
 */

/** So many bounces a lord bears, until the hero has stood again. */
export const BEARS_BOUNCES = 3
/** What it is shaken off with: over its edge, and down. */
const SHAKEN_ASIDE = 14
const SHAKEN_UP = 7

/** Whether it lets nobody bounce on it just now. Only the great ever do so. */
export const isFedUp = ({ kind, reign, bounces }: Foe): boolean =>
  (!!reign || !!kindOf(kind).isBoss) && bounces >= BEARS_BOUNCES

/** The hero has bounced on it once more. It is told when that was enough. */
export const bearBounce = (foe: Foe, run: Run) => {
  foe.bounces += 1
  if (!isFedUp(foe) || foe.bounces > BEARS_BOUNCES) return
  run.events.push({ type: "fedUp", x: foe.x, y: foe.y - foe.height })
}

/** Whichever side of it the hero is on, or comes from. */
const sideOf = ({ x, facing }: Hero, foe: Foe): Direction =>
  x === foe.x ? facing : x < foe.x ? -1 : 1

/** It shakes off a hero that comes down on it. Neither is hurt by that. */
export const shakeOff = (foe: Foe, run: Run) => {
  const { hero } = run
  hero.vx = sideOf(hero, foe) * SHAKEN_ASIDE
  hero.vy = -SHAKEN_UP
  hero.isJumping = false
  startMove(hero, "free")
  run.events.push({ type: "shakenOff", x: hero.x, y: hero.y })
}
