import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/stepFinds"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "../play"

const FIELD = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#...............@..............#
################################
`

/** A hero with these finds in the middle of a wide, empty room. */
export const fieldWith = (
  finds: readonly FindName[],
  stats: Partial<Stats> = {},
): Run => {
  const run = runIn(FIELD, { stats })
  for (const find of finds) giveFind(run, find)
  return run
}

let lastId = 1000

/** A foe this far from the hero that stands still, and can take a lot. */
export const putFoe = (
  run: Run,
  away: number,
  { kind = "sloshpot" as FoeName, health = 10_000, isStill = true } = {},
): Foe => {
  lastId += 1
  const room = run.rooms[run.at]
  const foe = createFoe(kind, lastId, run.hero.x + away, run.hero.y)
  foe.health = health
  if (isStill) foe.stunSteps = 100_000
  room.foes.push(foe)
  room.lostFoes += 1
  room.color = 0
  return foe
}

/** What was taken from a foe since it had this much health. */
export const lossOf = (foe: Foe, health = 10_000) => health - foe.health
