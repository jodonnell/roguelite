import { stepDeeds } from "@/src/sim/deeds/stepDeeds"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { playUntil } from "../play"

/** Fells a foe as soon as it can be hurt: some have a shell or a ward. */
export const fellFoe = (run: Run, foe: Foe) => {
  run.hero.safeSteps = 1e6
  let struckAt = -1
  const isGone = () => {
    if (run.freeze === 0 && run.step !== struckAt) {
      struckAt = run.step
      foe.safeSteps = 0
      foe.isWarded = false
      hurtFoe(run, foe, 1e5, 1)
      // As at the end of a step, before what happened in it is forgotten.
      stepDeeds(run)
    }
    return !run.rooms[run.at].foes.includes(foe)
  }
  playUntil(run, isGone, {}, 6000)
}

/** Hurts the hero, and counts it. */
export const hurt = (run: Run, damage: number) => {
  run.hero.safeSteps = 0
  hurtHero(run, damage, run.hero.x + 50)
  stepDeeds(run)
}
