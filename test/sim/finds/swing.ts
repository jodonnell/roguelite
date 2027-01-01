import type { FindName } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { isReady } from "../look"
import { play, playUntil } from "../play"
import { fieldWith } from "./field"

/* For finds that do something with a blow. */

/** A hero with these, that swings its weapon as if it had no blow of its own. */
export const plainRun = (finds: readonly FindName[]) =>
  fieldWith(finds, { ownAttack: null })

/** Strikes once to the right, from when it can until it can again. */
export const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}

/** All that lies or flies about because of this find. */
export const thingsOf = (run: Run, name: FindName) =>
  run.finds.things.filter(({ find }) => find === name)
