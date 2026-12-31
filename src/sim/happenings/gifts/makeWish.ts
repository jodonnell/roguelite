import type { Run } from "@/src/sim/state"
import { giftOf, tellOf } from "./give"

/** What is left of the hero then, and for how long nothing hurts it. */
const PART = 0.35
const SAFE_STEPS = 150
const FREEZE = 26

/** Has the wish come true where the hero would fall. Tells whether it did. */
export const makeWish = (run: Run): boolean => {
  const gift = giftOf(run, "wish")
  if (!gift) return false
  const { hero, stats } = run
  gift.isOver = true
  hero.health = Math.ceil(stats.health * PART)
  hero.safeSteps = SAFE_STEPS
  run.freeze = FREEZE
  tellOf(run, gift, "comes true", { health: hero.health })
  return true
}
