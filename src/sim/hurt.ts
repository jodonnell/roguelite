import { boxOf, overlaps } from "./body"
import { startMove } from "./hero"
import type { Run } from "./state"
import { kindOf } from "./stepFoes"

/** After a hit, nothing hurts the hero for this long. */
const SAFE_STEPS = 66
const HURT_FREEZE = 9
const LAST_FREEZE = 26
const THROW_BACK = 11
const THROW_UP = 10

/** Hits the hero, from the side that `fromX` is on. Tells whether it did. */
export const hurtHero = (run: Run, damage: number, fromX: number): boolean => {
  const { hero, stats } = run
  if (run.ending || hero.safeSteps > 0) return false
  hero.health = Math.max(0, hero.health - damage)
  hero.safeSteps = SAFE_STEPS
  hero.vx = ((hero.x < fromX ? -1 : 1) * THROW_BACK) / stats.weight
  hero.vy = -THROW_UP / stats.weight
  hero.isJumping = false
  startMove(hero, "hurt")
  run.freeze = HURT_FREEZE
  run.events.push({ type: "heroHurt", x: hero.x, y: hero.y, damage })
  if (hero.health === 0) {
    run.ending = "fallen"
    run.freeze = LAST_FREEZE
  }
  return true
}

export const touchFoes = (run: Run) => {
  const box = boxOf(run.hero)
  for (const foe of run.rooms[run.at].foes) {
    if (overlaps(box, boxOf(foe))) hurtHero(run, kindOf(foe.kind).touch, foe.x)
  }
}
