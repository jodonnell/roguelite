import { middleOf } from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { type BeekeeperKnack, tell } from "./bee"
import { FLING_SPEED, flingDamage, letGo, shove } from "./lift"

/*
 * With a chandelier in her bag, whom the bees let go of isn't flung. It hangs there
 * in wax, stops shots, and comes down on whoever is below with the next press.
 */

/** Then the wax gives way by itself. */
export const HANG_STEPS = 300

/** Tells whether it hangs now. */
export const hang = (state: BeekeeperKnack, run: Run, foe: Foe): boolean => {
  if (!run.finds.has.includes("barelyUsedChandelier")) return false
  const { x, y } = foe
  state.hung = { foe: foe.id, steps: 0, x, y }
  letGo(state)
  tell(run, "hung", middleOf(foe))
  return true
}

const drop = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  state.hung = null
  state.flung = {
    foe: foe.id,
    steps: 0,
    vx: 0,
    vy: FLING_SPEED,
    highest: -Infinity,
    // All of them have waxed it up there, wherever they are now.
    damage: flingDamage(run, state.bees.length),
    struck: [foe.id],
  }
  tell(run, "snapped", middleOf(foe))
}

/** The key is pressed while somebody hangs there. */
export const dropHung = (state: BeekeeperKnack, run: Run) => {
  const { hero } = run
  const foe = foeWith(run, state.hung?.foe)
  if (!foe || hero.spellWait === 0 || hero.move === "hurt") return
  hero.spellWait = 0
  drop(state, run, foe)
}

export const holdHung = (state: BeekeeperKnack, run: Run) => {
  const { hung } = state
  if (!hung) return
  const foe = foeWith(run, hung.foe)
  if (!foe) {
    state.hung = null
    return
  }
  hung.steps += 1
  if (hung.steps > HANG_STEPS) drop(state, run, foe)
  else shove(foe, (hung.x - foe.x) * 0.3, (hung.y - foe.y) * 0.3)
}
