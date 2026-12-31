import { isHuntedHere } from "@/src/sim/hunter/hunter"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"

/** So long the gold is seen in a fight when there is more of it, or less. */
const GOLD_SECONDS = 1.6
/** It goes at once as a fight begins, and comes back at leisure. */
const GOES = 9
const COMES = 2.5

const follow = (now: number, isWanted: boolean, seconds: number) => {
  const to = isWanted ? 1 : 0
  const next = now + (to - now) * (1 - Math.exp(-seconds * (to ? COMES : GOES)))
  return Math.abs(to - next) < 0.01 ? to : next
}

/** How far that is seen which nobody needs in a fight, from 0 to 1. */
export const createQuiet = () => {
  let shown: Run | null = null
  let all = 1
  let purse = 1
  let left = 0
  return {
    showGold() {
      left = GOLD_SECONDS
    },
    step(run: Run, seconds: number) {
      const isPeace =
        (isWon(run.rooms[run.at]) && !isHuntedHere(run)) || !!run.ending
      if (shown !== run) {
        shown = run
        all = purse = isPeace ? 1 : 0
        left = 0
      }
      left -= seconds
      all = follow(all, isPeace, seconds)
      // Coins fly to it, so it is there at once.
      purse =
        left > 0
          ? Math.min(1, purse + seconds * 8)
          : follow(purse, isPeace, seconds)
      return { all, purse }
    },
  }
}
