import type { Run } from "@/src/sim/state"
import { createBoo, stepBoo } from "./boo"
import { createCracks, stepCracks } from "./cracks"
import type { Fun, FunName } from "./fun"

export const createFun = (name: FunName): Fun =>
  name === "crack" ? createCracks() : createBoo()

/** Last in each step, when all has moved and hit. */
export const stepFun = (run: Run) => {
  const { fun } = run
  if (!fun || run.ending) return
  if (fun.name === "crack") stepCracks(run, fun)
  else stepBoo(run, fun)
}
