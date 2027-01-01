import { atHand } from "@/src/sim/atHand"
import { CELL } from "@/src/sim/grid"
import { createHero } from "@/src/sim/hero"
import { freshStats, type Ringer } from "@/src/sim/ringers"
import { hurtFoe } from "@/src/sim/hurt"
import { createKnack } from "@/src/sim/knack"
import { createOdd } from "@/src/sim/quirks/odd"
import type { Run } from "@/src/sim/state"
import { beginTricks } from "@/src/sim/tricks/bought"
import type { Fellows, FellowsWhat } from "./fellows"

/*
 * Who came home lives, and stands by the rope of the washing basket. Hold up, and that one
 * comes down right where the hero is, fights on, and the tired one goes home. But whoever
 * falls is gone for good.
 */

/** For so long up has to be held. */
export const PULL_STEPS = 26
/** So long it takes to come down, and until the other is out of sight. */
export const LANDS = 20
export const GOES = 96
/** Nothing hurts who has just landed for so long. */
const SAFE_STEPS = 70
/** It jumps out of the basket, ahead of the other. */
const HOPS = { vx: 7, vy: -9 }
/** How far its landing is felt, and how hard. */
const SLAM = { aside: 210, over: 190, blow: 1.5, push: 1.7 }
const LETS_GO = 3
/** With less health than this, those at home ask. */
const TIRED = 0.4

const tell = (
  run: Run,
  what: FellowsWhat,
  who: Ringer,
  to: Ringer = run.ringer,
) => {
  const { x, y, height } = run.hero
  run.events.push({ type: "fellows", what, who, to, x, y: y - height, at: 0 })
}

/** Puts another ringer where the hero is. All that it carries goes from hand to hand. */
const takeOver = (run: Run, ringer: Ringer) => {
  const { hero: tired } = run
  run.ringer = ringer
  run.weapon = null
  run.stats = freshStats(run)
  run.odd = createOdd()
  run.hero = createHero(
    tired.x,
    tired.y,
    run.stats,
    createKnack(ringer.hero, run.stats),
  )
  const { facing, held, wasX, wasY } = tired
  Object.assign(run.hero, { facing, held, wasX, wasY, safeSteps: SAFE_STEPS })
  Object.assign(run.hero, { vx: HOPS.vx * facing, vy: HOPS.vy })
  beginTricks(run)
}

const slam = (run: Run) => {
  const { hero, stats } = run
  for (const foe of run.rooms[run.at].foes) {
    const isNear =
      Math.abs(foe.x - hero.x) - foe.width / 2 < SLAM.aside &&
      Math.abs(foe.y - hero.y) < SLAM.over
    if (!isNear || foe.isAsleep) continue
    hurtFoe(run, foe, stats.damage * SLAM.blow, foe.x < hero.x ? -1 : 1, {
      push: SLAM.push,
    })
  }
}

/** Whether the key of the rope has nothing else to do here. */
const canPull = (run: Run): boolean => {
  const { hero, homeward, ending } = run
  const near = atHand(run)
  return (
    !ending &&
    !homeward.ride &&
    !hero.thrown &&
    hero.isGrounded &&
    hero.move === "free" &&
    !near.basket &&
    !near.bell &&
    !near.opens &&
    !near.lectern &&
    !near.guest &&
    hero.y > 2 * CELL
  )
}

export const stepRelief = (run: Run, fellows: Fellows, isHurt: boolean) => {
  const { coming } = fellows
  if (coming) {
    const steps = coming.steps + 1
    fellows.coming = steps < GOES ? { ...coming, steps } : null
    if (steps < LANDS) {
      // Nobody is hit on a rope.
      run.hero.safeSteps = Math.max(run.hero.safeSteps, 2)
      run.odd.busySteps = Math.max(run.odd.busySteps, 2)
    }
    if (steps !== LANDS) return
    takeOver(run, coming.ringer)
    fellows.relieved.push(coming.before)
    fellows.hasAsked = false
    tell(run, "lands", coming.ringer, coming.before)
    tell(run, "waves", coming.before, coming.ringer)
    slam(run)
    return
  }
  const [next] = fellows.ready
  if (!next || run.ending) return
  const { hero, stats } = run
  if (!fellows.hasAsked && hero.health < stats.health * TIRED) {
    fellows.hasAsked = true
    tell(run, "asks", next)
  }
  const pulls = hero.held.up && canPull(run) && !isHurt
  fellows.pulled = pulls
    ? fellows.pulled + 1
    : isHurt
      ? 0
      : Math.max(0, fellows.pulled - LETS_GO)
  if (fellows.pulled < PULL_STEPS) return
  fellows.pulled = 0
  fellows.ready = fellows.ready.slice(1)
  fellows.coming = { ringer: next, before: run.ringer, steps: 0 }
  tell(run, "pulls", next)
}
