import { isHunter } from "./hunter/hunter"
import { boasterOf } from "./lucky/luck"
import type { Run } from "./state"

/*
 * What becomes of the purse of a ringer that falls. It bursts, and no coin of it is ever
 * simply gone: somebody has it, and one can go and get it. The same part gets home from
 * every fall. If the hunter did it, that has all the rest.
 */

export type Heaps = Readonly<{ home: number; lucky: number; hunter: number }>

/** So much of it the hunter finds, and the half of the lucky one too if there is none. */
const HUNTERS = 0.25

/** Whether it was the hunter that felled this ringer. */
export const isHunted = ({ ending, felledBy }: Run): boolean =>
  ending === "fallen" && felledBy?.type === "foe" && isHunter(felledBy)

/** What a ringer had on it as it fell. The hunter has put most of it away by now. */
export const carriedBy = (run: Run): number =>
  run.gold + (isHunted(run) ? (run.hoard.kept.at(-1)?.gold ?? 0) : 0)

export const heapsOf = (run: Run): Heaps => {
  const all = carriedBy(run)
  if (isHunted(run)) return { home: run.gold, lucky: 0, hunter: all - run.gold }
  const home = Math.floor(all * run.stats.homeShare)
  const hunter = Math.floor(all * HUNTERS)
  const rest = all - home - hunter
  return boasterOf(run)
    ? { home, lucky: rest, hunter }
    : { home, lucky: 0, hunter: hunter + rest }
}
