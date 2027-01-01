import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { createFoe } from "@/src/sim/stepFoes"
import { isReady } from "../look"
import { play, playUntil, runIn } from "../play"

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

/** A foe this far from the hero that stands still, and can take a lot. */
export const putFoe = (
  run: Run,
  away: number,
  { kind = "sloshpot" as FoeName, health = 10_000, isStill = true } = {},
): Foe => {
  lastId += 1
  const room = run.rooms[run.at]
  const foe = createFoe(kind, lastId, run.hero.x + away, FLOOR)
  foe.health = health
  if (isStill) foe.stunSteps = 100_000
  room.foes.push(foe)
  room.lostFoes += 1
  room.color = 0
  return foe
}

/** What was taken from a foe since it had this much health. */
export const lossOf = (foe: Foe, health = 10_000) => health - foe.health

/** A hero that swings its weapon as if it had no blow of its own. */
export const plainRun = (finds: readonly FindName[]) =>
  fieldWith(finds, { ownAttack: null })

/** Strikes once to the right, from when it can until it can again. */
export const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}

/** All that lies or flies about because of this find. */
export const thingsOf = (run: Run, name: FindName) =>
  run.finds.things.filter(({ find }) => find === name)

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
