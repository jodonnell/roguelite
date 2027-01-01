import type { Run } from "@/src/sim/state"
import { stepBait } from "./bait"
import { placeLucky, stepLucky } from "./lucky"
import { placeTeapot, stepTeapot } from "./teapot"

/** To try it out, one needn't wait long for the hunter. */
const SOON = 0.8

/** Puts into the castle what the idea needs, as a part of it begins. */
export const placeFun = (run: Run) => {
  const { fun, hunter, began } = run
  if (fun?.name === "bait" && hunter && began === 0) hunter.appetite = SOON
  // Only whoever sets out meets it, and nobody further in.
  if (fun?.name === "lucky" && began === 0) placeLucky(run, fun)
  if (fun?.name === "teapot") placeTeapot(run, fun)
}

/** What the idea that is tried out does in a step, if there is one. */
export const stepFun = (run: Run) => {
  const { fun } = run
  if (!fun) return
  // At home it is paid for.
  if (fun.name === "teapot") stepTeapot(run, fun)
  if (run.ending) return
  if (fun.said) {
    const steps = fun.said.steps - 1
    fun.said = steps > 0 ? { ...fun.said, steps } : null
  }
  if (fun.name === "bait") stepBait(run, fun)
  if (fun.name === "lucky") stepLucky(run, fun)
}
