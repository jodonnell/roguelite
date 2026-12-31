import { STEPS_PER_SECOND } from "@/src/sim/pace"

/** Counts the steps in the time that goes by, for what moves in steps. */
export const createSteps = () => {
  let left = 0
  return (seconds: number): number => {
    left += seconds * STEPS_PER_SECOND
    const steps = Math.floor(left)
    left -= steps
    return steps
  }
}
