import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn, struckBy } from "../play"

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

const FLOOR = 9 * CELL

/** A hero with these finds in the middle of a wide, empty room. */
export const fieldWith = (
  finds: readonly FindName[],
  stats: Partial<Stats> = {},
): Run => {
  const run = runIn(FIELD, { stats })
  // It is about the finds alone: his bell would take what they are to answer to.
  run.hero.knack = null
  // Nobody comes by who is not asked for.
  run.finds.seller = null
  // Foes only stand there to be hit, unless a test says otherwise.
  run.hero.safeSteps = Infinity
  for (const find of finds) giveFind(run, find)
  return run
}

let lastId = 1000

type Wanted = Readonly<{ kind?: FoeName; health?: number; isStill?: boolean }>

/** A foe this far from the hero that stands still, and can take a lot. */
export const putFoe = (
  run: Run,
  away: number,
  { kind, health = 10_000, isStill = true }: Wanted = {},
): Foe => {
  lastId += 1
  const room = run.rooms[run.at]
  const foe = createFoe(kind ?? "slipsmith", lastId, run.hero.x + away, FLOOR)
  // So what finds reach doesn't change with how large that is.
  if (!kind) Object.assign(foe, { width: 72, height: 84 })
  foe.health = health
  if (isStill) foe.stunSteps = 100_000
  room.foes.push(foe)
  room.lostFoes += 1
  room.color = 0
  return foe
}

/** Has somebody strike the hero once, who is gone right after that. */
export const wound = (run: Run) => {
  const isReady = ({ freeze, hero }: Run) =>
    freeze === 0 && hero.move === "free"
  playUntil(run, isReady)
  const foe = putFoe(run, 0)
  struckBy(run, foe)
  const room = run.rooms[run.at]
  room.foes = room.foes.filter((other) => other !== foe)
  run.hero.safeSteps = Infinity
  if (!run.ending) playUntil(run, isReady)
}

/** What was taken from a foe since it had this much health. */
export const lossOf = (foe: Foe, health = 10_000) => health - foe.health

/** Drops the hero in a plunge from high over the floor, until it bounces or lands. */
export const plungeDown = (run: Run) => {
  const { hero } = run
  hero.y = FLOOR - 300
  hero.vx = 0
  hero.vy = 0
  hero.isGrounded = false
  play(run, {}, 1)
  playUntil(run, ({ freeze }) => freeze === 0)
  play(run, { down: true, attack: true }, 1)
  return playUntil(run, ({ hero: { move } }) => move !== "plunge", {
    down: true,
  })
}
