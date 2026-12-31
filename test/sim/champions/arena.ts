import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { TRICK } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { createFoe } from "@/src/sim/stepFoes"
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
#..............@...............#
################################
`

export const foesOf = (run: Run) => run.rooms[run.at].foes

type Options = Readonly<{
  /** How many cells to the right of the hero it is, and how many above. */
  aside?: number
  above?: number
  picture?: string
  stats?: Partial<Stats>
  /** Whether its bargain still stands, if it offers one. */
  isAtPeace?: boolean
}>

/** A hero and a champion, alone in a hall. */
export const meet = (
  kind: FoeName,
  {
    aside = 5,
    above = 0,
    picture = HALL,
    stats,
    isAtPeace = false,
  }: Options = {},
) => {
  const run = runIn(picture, { stats })
  const { hero } = run
  const x = hero.x + aside * CELL
  const foe = crown(createFoe(kind, 50, x, hero.y - above * CELL))
  if (foe.reign?.pact && !isAtPeace) foe.reign.pact = "refused"
  run.rooms[run.at].foes = [foe]
  run.rooms[run.at].lostFoes = 1
  return { run, hero, foe }
}

export const isAt = (foe: Foe, mood: Foe["mood"]) => () =>
  foe.mood === mood && foe.attack === TRICK

/** Has it begin its trick now, with the hero where it is. */
export const untilTrick = (run: Run, foe: Foe) => {
  const { hero } = run
  const health = hero.health
  if (foe.reign) foe.reign.attacks = 1
  hero.safeSteps = 1e6
  playUntil(run, isAt(foe, "windup"))
  Object.assign(hero, { safeSteps: 0, health })
}
