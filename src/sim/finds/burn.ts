import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { mightOf, nip } from "./harm"
import { gainOf } from "./themes"

/*
 * Fire is the same whoever has lit it: a foe that burns loses a little health again
 * and again, whatever it guards itself with, until the flames are out.
 */

export const BURN_STEPS = 120
/** It hurts once in so many steps, and takes this part of a blow. */
export const BITES_EVERY = 20
const BURN = 0.22

/** Sets a foe alight, or feeds the fire that is there. */
export const ignite = (run: Run, foe: Foe) => {
  if (foe.health <= 0 || foe.safeSteps > 0) return
  const { burning } = run.finds
  const fire = burning.find((one) => one.foe === foe.id)
  if (fire) fire.steps = BURN_STEPS
  else burning.push({ foe: foe.id, steps: BURN_STEPS })
}

export const stepBurning = (run: Run) => {
  const { finds } = run
  for (const fire of finds.burning) {
    fire.steps -= 1
    const foe = foeWith(run, fire.foe)
    if (!foe) fire.steps = 0
    else if (fire.steps % BITES_EVERY === 0) {
      const harm = mightOf(run) * BURN * (1 + gainOf(run, "fire"))
      nip(run, foe, harm, run.hero.x, { isSure: true })
    }
  }
  finds.burning = finds.burning.filter(({ steps }) => steps > 0)
}
