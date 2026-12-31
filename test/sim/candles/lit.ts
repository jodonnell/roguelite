import type { CandleName } from "@/src/sim/candles"
import { createCandles } from "@/src/sim/candles/candles"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "../play"

/** A wide hall with nothing in it. The hero stands in its middle. */
const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#...............@..............#
################################
################################
`
const FLOOR = 16 * CELL

/** A run in an empty hall, with these candles lit. */
export const litRun = (...lit: CandleName[]): Run => {
  const run = runIn(HALL)
  run.candles = createCandles(lit, run.castle)
  return run
}

/** Puts a foe so far beside the hero. */
export const addFoe = (run: Run, kind: FoeName, aside: number): Foe => {
  const room = run.rooms[run.at]
  const id = 100 + room.foes.length
  const foe = createFoe(kind, id, run.hero.x + aside, FLOOR)
  room.foes.push(foe)
  room.lostFoes += 1
  return foe
}
