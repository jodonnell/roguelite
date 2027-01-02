import type { Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { hitTraps } from "@/src/sim/stepTraps"
import { farOf, type Trap, type TrapPlan } from "@/src/sim/traps/trap"
import { playUntil, runIn } from "../play"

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
#.@............................#
################################
################################
`
/** The row of the floor in it. */
export const FLOOR = 16

type Options = Parameters<typeof runIn>[1]

/** A run in an empty hall with this trap in it. */
export const hallWith = (plan: TrapPlan, options: Options = {}) => {
  const run = runIn(HALL, { ...options, traps: [plan] })
  return { run, trap: trapIn(run) }
}

/** The trap as it is now: coming in by a door makes it anew. */
export const trapIn = (run: Run): Trap => run.rooms[run.at].traps[0]

export const until = (run: Run, mood: Trap["mood"]) =>
  playUntil(run, () => trapIn(run).mood === mood)

export const putHero = ({ hero }: Run, x: number, y = FLOOR * CELL) => {
  Object.assign(hero, { x, y, wasX: x, wasY: y, vx: 0, vy: 0 })
  hero.isGrounded = y === FLOOR * CELL
}

/** Puts a foe in the hall that stays where it is. */
export const putFoe = (
  run: Run,
  x: number,
  y = FLOOR * CELL,
  kind: FoeName = "slipsmith",
) => {
  const foe = createFoe(kind, 100 + run.rooms[run.at].foes.length, x, y)
  foe.isGrounded = true
  foe.stunSteps = Infinity
  run.rooms[run.at].foes.push(foe)
  return foe
}

export const isHurt = ({ hero, stats }: Run) => hero.health < stats.health

/** Has the hero strike what is at the far end of a trap: its lever, tassel or cleat. */
export const strikeFar = (run: Run, direction: Direction = 1) => {
  const { x, y } = farOf(trapIn(run))
  const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
  hitTraps(run, box, { direction, isPlunge: false, struck: [] })
}
