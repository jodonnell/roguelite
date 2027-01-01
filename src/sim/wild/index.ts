import type { Run } from "@/src/sim/state"
import { createAgain, stepAgain } from "./again"
import { stepRibbon } from "./ribbon"

/** Foes come a little bolder, as the hero isn't alone: not with more health. */
const BOLDER = 0.25

/** Readies the castle for the idea that is tried out, if there is one. */
export const beginWild = ({ wild, rooms }: Run) => {
  if (!wild) return
  if (wild.name === "again") wild.again ??= createAgain()
  for (const room of rooms) {
    if (room.boldness > 0) room.boldness = Math.min(1, room.boldness + BOLDER)
  }
}

export const stepWild = (run: Run) => {
  const { wild } = run
  if (!wild || run.ending) return
  if (wild.name === "ribbon") stepRibbon(run, wild)
  else stepAgain(run, wild)
}
