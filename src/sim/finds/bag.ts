import type { Run } from "@/src/sim/state"
import type { Finds } from "./find"
import { type FindName, findOf } from "./index"

export const createFinds = (at: number): Finds => ({
  has: [],
  force: 1,
  stretch: 1,
  tallies: {},
  saved: {},
  restsUntil: {},
  things: [],
  at,
  opened: [],
  bundles: [],
  seller: null,
  offer: null,
  wasUp: false,
})

/** Puts a find into the bag. Nobody has the same one twice. */
export const giveFind = (run: Run, name: FindName) => {
  if (run.finds.has.includes(name)) return
  run.finds.has.push(name)
  findOf(name).found?.(run)
}
