import type { Run } from "@/src/sim/state"
import { giveBoon, giveWards, weakenLords } from "./boons"
import { type FolkName, folkOf } from "./index"
import { endedOf } from "./tales"

/** Has a keepsake do what it does in this castle. Tells what that heals. */
export const useKeepsake = (run: Run, name: FolkName): number => {
  const { boon, wards = 0, lords = 1 } = folkOf(name).keepsake
  if (wards > 0) giveWards(run, wards)
  if (lords < 1) weakenLords(run, lords)
  return boon ? giveBoon(run, boon) : 0
}

/** Gives a new heir all that was left to the family. */
export const useKeepsakes = (run: Run) => {
  for (const name of endedOf(run.folk.known)) useKeepsake(run, name)
}

/** What a room gives when somebody first comes into it. */
export const warmthOf = ({ folk }: Run): number =>
  endedOf(folk.known).reduce(
    (sum, name) => sum + (folkOf(name).keepsake.warmth ?? 0),
    0,
  )
