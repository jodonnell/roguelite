import { middleOf } from "@/src/sim/body"
import { foeWith } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type Bee,
  type BeekeeperKnack,
  flyTo,
  HONEYED,
  setTask,
  tell,
} from "./bee"
import { SETTLE_STEPS } from "./guard"

/*
 * What is too heavy to be thrown takes all the stings at once: those that are on it rise
 * over it in a fan, come down as one, and are home again to guard their keeper.
 */

/** One sees them rise, and then they drop. */
export const RISE_STEPS = 13
const DROP_STEPS = 4
const RISES = 74
const APART = 46
/** What each has saved up for it, in stings on honey. */
const SWOOP_DAMAGE = 1.7
const SWOOP_PUSH = 0.4
/** All stands still for a moment, the longer the more of them there are. */
const FREEZE = { least: 4, perBee: 1, most: 10 }

/** They come off it as one. */
const strike = (state: BeekeeperKnack, run: Run) => {
  const { swoop } = state
  const foe = foeWith(run, swoop?.foe)
  state.swoop = null
  const all = state.bees.filter(({ task }) => task === "called")
  for (const bee of all) {
    setTask(bee, "home")
    // They come back as a wall, and not one by one.
    bee.taskSteps = SETTLE_STEPS
    bee.vy = -16
  }
  if (!foe || !swoop) return
  const { least, perBee, most } = FREEZE
  const at = middleOf(foe)
  tell(run, "swoop", at, 0.1 + 0.08 * all.length)
  const damage = run.stats.beeDamage * HONEYED * SWOOP_DAMAGE * all.length
  const way = foe.x < run.hero.x ? -1 : 1
  hurtFoe(run, foe, damage, way, { kind: "knack", push: SWOOP_PUSH })
  run.freeze = Math.max(run.freeze, Math.min(most, least + perBee * all.length))
}

export const stepSwoop = (state: BeekeeperKnack, run: Run) => {
  const { swoop } = state
  if (!swoop) return
  swoop.steps += 1
  if (swoop.steps >= RISE_STEPS + DROP_STEPS || !foeWith(run, swoop.foe)) {
    strike(state, run)
  }
}

/** In a fan over it, and then right down into it. */
export const swoopDown = (
  { swoop }: BeekeeperKnack,
  run: Run,
  bee: Bee,
  i: number,
) => {
  const foe = foeWith(run, swoop?.foe)
  if (!foe || !swoop) {
    setTask(bee, "home")
    return
  }
  const { x, y } = middleOf(foe)
  if (swoop.steps > RISE_STEPS) {
    flyTo(bee, { x, y }, 60, 0.9)
    return
  }
  const aside = i - (run.stats.bees - 1) / 2
  const top = foe.y - foe.height - RISES + Math.abs(aside) * 12
  flyTo(bee, { x: x + aside * APART, y: top }, 30, 0.5)
}
