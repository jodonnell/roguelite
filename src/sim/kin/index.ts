import type { Run } from "@/src/sim/state"
import { placeSitters, stepCarry } from "./carry"
import type { Kin, KinPlan } from "./kin"
import { stepRelief } from "./relief"

/** Puts what is left of a family into a run, or takes it along into the next part. */
export const placeKin = (run: Run, plan?: KinPlan, before?: Kin) => {
  if (before) {
    // Who still sits in the part before isn't met here.
    const sitters = before.riders.map((one) => ({
      ...before.sitters[one],
      room: run.at,
    }))
    const riders = sitters.map((_, i) => i)
    run.kin = { ...before, sitters, riders, coming: null, pulled: 0, health: 0 }
  } else if (plan) {
    run.kin = {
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

export const stepKin = (run: Run) => {
  const { kin } = run
  if (!kin) return
  // Whatever it was that hurt the hero, and in whichever step.
  const isHurt = run.hero.health < kin.health
  if (kin.name === "piggyback") stepCarry(run, kin, isHurt)
  else stepRelief(run, kin, isHurt)
  kin.health = run.hero.health
}
