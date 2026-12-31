import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import { burst } from "@/src/sim/stepShots"
import { gain, MOST_TOLLS, type Place, tell } from "./light"

/*
 * What becomes of the bell with the unhurried clapper in it: it no longer rings when it
 * is hit, however well he times that. It keeps each hit, and lets all out as he comes up.
 */

/** He can wait for so long until somebody hits him. */
export const WAIT_STEPS = 150
/** One blow is one hit, however long it lasts. */
const HIT_SAFE_STEPS = 18
const HIT_FREEZE = 5

export const isUnhurried = ({ finds }: Run) =>
  finds.has.includes("unhurriedClapper")

export const isFull = ({ kept }: BellguardKnack) => kept >= MOST_TOLLS

export const keep = (
  state: BellguardKnack,
  run: Run,
  { by }: Harm,
  at: Place,
) => {
  const { hero } = run
  state.kept += 1
  gain(state, run)
  // Three hits are three tolls, whatever he had before.
  state.tolls = Math.max(state.tolls, Math.min(MOST_TOLLS, state.kept))
  hero.safeSteps = Math.max(hero.safeSteps, HIT_SAFE_STEPS)
  run.freeze = Math.max(run.freeze, HIT_FREEZE)
  if (typeof by === "object" && "shot" in by) burst(run, by.shot)
  tell(run, `kept ${state.kept}`, 0.15 + 0.1 * state.kept, at)
}
