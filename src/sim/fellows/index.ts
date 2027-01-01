import type { Run } from "@/src/sim/state"
import { placeSitters, stepCarry } from "./carry"
import type { Fellows, FellowsPlan } from "./fellows"
import { stepRelief } from "./relief"

/** Puts what is left of a family into a run, or takes it along into the next part. */
export const placeFellows = (
  run: Run,
  plan?: FellowsPlan,
  before?: Fellows,
) => {
  if (before) {
    // Who still sits in the part before isn't met here.
    const sitters = before.riders.map((one) => ({
      ...before.sitters[one],
      room: run.at,
    }))
    const riders = sitters.map((_, i) => i)
    run.fellows = {
      ...before,
      sitters,
      riders,
      coming: null,
      pulled: 0,
      health: 0,
    }
  } else if (plan) {
    run.fellows = {
      name: plan.name,
      sitters: placeSitters(run, plan),
      riders: [],
      ready: [...plan.ready],
      pulled: 0,
      coming: null,
      relieved: [],
      hasAsked: false,
      health: run.hero.health,
    }
  }
}

export const stepFellows = (run: Run) => {
  const { fellows } = run
  if (!fellows) return
  // Whatever it was that hurt the hero, and in whichever step.
  const isHurt = run.hero.health < fellows.health
  if (fellows.name === "piggyback") stepCarry(run, fellows, isHurt)
  else stepRelief(run, fellows, isHurt)
  fellows.health = run.hero.health
}
