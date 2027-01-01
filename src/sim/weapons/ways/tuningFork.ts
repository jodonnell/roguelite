import { middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { tellCraft, type Way } from "./way"

/*
 * The tuning fork has no bee stay with a foe: all fly out on one note, strike as one, and
 * turn back. Until they are home again she has neither sting nor shield.
 */

export type TuningForkCraft = {
  of: "tuningFork"
  /** They are on their way out, and then on their way back. */
  sent: "out" | "back" | null
}

/** So many of them are a full chord. */
const FULL = 5

export const soundChord = (
  state: TuningForkCraft,
  run: Run,
  foe: Foe,
  bees: number,
) => {
  if (state.sent !== "out") return
  state.sent = "back"
  const force = Math.min(1, bees / FULL)
  tellCraft(run, "tuningFork", "chord", middleOf(foe), { force })
}

/** All are home, and it can be struck again. */
export const humFork = (state: TuningForkCraft, run: Run) => {
  if (state.sent === null) return
  state.sent = null
  tellCraft(run, "tuningFork", "hums", middleOf(run.hero))
}

export const tuningFork: Way<TuningForkCraft> = {
  create: () => ({ of: "tuningFork", sent: null }),
}
