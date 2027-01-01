import { sinOf } from "@/src/sim/angles"
import { type Direction, moveBody } from "@/src/sim/body"
import { ignite } from "@/src/sim/finds/burn"
import { hit } from "@/src/sim/finds/harm"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * With the toasting fork, whoever is ridden down stays on the lance and is carried
 * along, until a wall smashes them all and sets them alight, or a blow flings them off.
 */

type Forked = {
  /** Those on it, by number, from its tip on. */
  fork: number[]
}

const MOST = 3
/** Whoever is as heavy as this isn't lifted. */
const HEAVY = 5
/** What the lance takes from whom it lifts, as a part of what it takes else. */
export const LIFTS_FOR = 0.25
/** So far apart they are on it, and the first so far from its tip. */
const APART = 52
const FROM_TIP = 34
const NEAREST = 64
/** The lance is so high above the ground. */
const HIGH = 44
/** It can do nothing up there. It is dazed anew in each step. */
const HELD = 2
/** They get to their place on it no faster than this. */
const FASTEST = 46
/** How high they are thrown by a wheel, over the horse. */
const OVER = 95
/** What is thrown up by a wall. */
const TOSS = 12

export const canFork = (run: Run, state: Forked, foe: Foe): boolean => {
  const { weight, isBoss } = kindOf(foe.kind)
  return (
    run.finds.has.includes("toastingFork") &&
    state.fork.length < MOST &&
    weight < HEAVY &&
    !isBoss &&
    !foe.reign
  )
}

export const putOnFork = (state: Forked, foe: Foe) => {
  if (foe.health <= 0) return
  state.fork.push(foe.id)
}

/** Goes towards its place as far as nothing solid is in the way. */
const carry = (run: Run, foe: Foe, x: number, y: number): boolean => {
  const { wasX, wasY } = foe
  const go = (by: number) => Math.max(-FASTEST, Math.min(FASTEST, by))
  foe.vx = go(x - foe.x)
  foe.vy = go(y - foe.y)
  const { hitWall } = moveBody(foe, run.rooms[run.at].grid, true)
  Object.assign(foe, { vx: 0, vy: 0, wasX, wasY })
  foe.isGrounded = false
  foe.stunSteps = Math.max(foe.stunSteps, HELD)
  return hitWall
}

const smash = (
  run: Run,
  held: readonly Foe[],
  damage: number,
  way: Direction,
) => {
  for (const foe of held) {
    ignite(run, foe)
    hit(run, foe, damage, foe.x + way)
    foe.vy = Math.min(foe.vy, -TOSS)
  }
}

/**
 * Has them come along for a step. Tells whether they were smashed at a wall, which
 * the hero hits only after them.
 */
export const holdFork = (
  run: Run,
  state: Forked,
  { reach, damage, turned }: { reach: number; damage: number; turned: number },
): boolean => {
  const { hero } = run
  const { facing }: Hero = hero
  const held = state.fork.flatMap((id) => foeWith(run, id) ?? [])
  state.fork = held.map(({ id }) => id)
  let isAtWall = false
  held.forEach((foe, i) => {
    const far = Math.max(NEAREST, reach - FROM_TIP - i * APART)
    const low = Math.min(hero.y - 12, hero.y - HIGH + foe.height / 2)
    const over = sinOf(turned * Math.PI) * OVER
    const hitWall = carry(run, foe, hero.x + facing * far, low - over)
    // One that still comes from behind meets no wall in front of it.
    isAtWall ||= hitWall && turned === 0 && (foe.x - hero.x) * facing > 0
  })
  if (!isAtWall) return false
  state.fork = []
  smash(run, held, damage, facing)
  return true
}
