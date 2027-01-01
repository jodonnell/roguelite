import type { Run } from "@/src/sim/state"
import { CRIT } from "./crits"
import type { Finds } from "./find"
import { type FindName, findOf } from "./index"

export const createFinds = (at: number, random: number): Finds => ({
  has: [],
  force: 1,
  stretch: 1,
  crit: {
    harm: CRIT,
    isSure: false,
    isOneInThree: false,
    lucky: 0,
    struck: 0,
    random,
  },
  tallies: {},
  saved: {},
  restsUntil: {},
  burning: [],
  things: [],
  at,
  opened: [],
  hasFirst: false,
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

/** Takes a find out of the bag, with all that it was up to. */
export const loseFind = (run: Run, name: FindName) => {
  const { finds } = run
  finds.has = finds.has.filter((other) => other !== name)
  finds.things = finds.things.filter(({ find }) => find !== name)
  delete finds.tallies[name]
  delete finds.saved[name]
  delete finds.restsUntil[name]
  if (name === "leftBehindShadow") run.lure = null
}
