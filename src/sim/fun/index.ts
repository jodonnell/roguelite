import type { Run } from "@/src/sim/state"
import { createCracks, stepCracks } from "./cracks"
import type { Fun, FunName } from "./fun"

export const createFun = (_name: FunName): Fun => createCracks()

/** Last in each step, when all has moved and hit. */
export const stepFun = (run: Run) => {
  const { fun } = run
  if (!fun || run.ending) return
  stepCracks(run, fun)
}
