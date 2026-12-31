import { bearsLikeLord } from "@/src/sim/champions/bearing"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { isHeavy } from "./around"

const HEAVY_PART = 0.4

/** Holds a foe quite still. What it was about to do, it has to begin anew. */
export const holdFast = (foe: Foe, steps: number): boolean => {
  if (bearsLikeLord(foe) || foe.safeSteps > 0) return false
  const lasts = Math.round(steps * (isHeavy(foe) ? HEAVY_PART : 1))
  foe.heldSteps = Math.max(foe.heldSteps, lasts)
  if (!isHeavy(foe)) {
    foe.vx = 0
    foe.vy = 0
    setMood(foe, "idle")
  }
  return true
}

/** Heals the hero, up to all the health that it can have. */
export const feed = ({ hero, stats }: Run, health: number) => {
  hero.health = Math.max(
    hero.health,
    Math.min(stats.health, hero.health + health),
  )
}
