import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"

const COMING_STEPS = 24

/**
 * How far the words in a room are to be seen, from 0 to 1. They stay away as long as
 * there are foes, or some still to come, and then fade in.
 */
export const createCalm = () => {
  let fightingUntil = -COMING_STEPS
  let seen: Run | null = null
  return (run: Run, alpha: number): number => {
    if (seen !== run) fightingUntil = -COMING_STEPS
    seen = run
    if (!isWon(run.rooms[run.at])) {
      fightingUntil = run.step
      return 0
    }
    return Math.min(1, (run.step + alpha - fightingUntil) / COMING_STEPS)
  }
}
