import type { Run } from "@/src/sim/state"
import { middleOf, show } from "./around"

/** For how long nothing hurts who has just kept on its feet. */
const STOOD_SAFE_STEPS = 100
const STOOD_FREEZE = 18

/** What is left of a hit on a hero that is full, if there is a skin on it. */
export const soften = (run: Run, damage: number): number => {
  const { hero, stats } = run
  if (stats.skin === 0 || hero.health < stats.health) return damage
  show(run, "porridge", "skin", middleOf(hero))
  if (stats.scald > 0) hero.owed = [...hero.owed, "scald"]
  return damage * (1 - stats.skin)
}

/** Keeps the hero on its feet where it would fall, once in each room. */
export const stand = (run: Run): boolean => {
  const { hero, stats } = run
  if (!stats.lastStand || hero.hasStood) return false
  hero.hasStood = true
  hero.health = 1
  hero.safeSteps = STOOD_SAFE_STEPS
  run.freeze = STOOD_FREEZE
  show(run, "porridge", "stand", middleOf(hero))
  return true
}
