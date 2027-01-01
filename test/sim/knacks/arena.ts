import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { TRICK } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { KnackState } from "@/src/sim/heroes/knacks"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "../play"
export { foesOf } from "../look"
import { foesOf } from "../look"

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

/** A hero with its knack, alone in a wide hall. Nothing hurts it. */
export const alone = (hero: HeroName, picture = HALL): Run => {
  const run = runIn(picture, {
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
  run.hero.safeSteps = 1e6
  return run
}

let lastId = 500

/** Puts a foe so many cells to the right of the hero, that can take a lot. */
export const put = (run: Run, kind: FoeName, aside: number, above = 0): Foe => {
  const { x, y } = run.hero
  lastId += 1
  const foe = createFoe(kind, lastId, x + aside * CELL, y - above * CELL)
  Object.assign(foe, { health: 10_000, isGrounded: above === 0 })
  foesOf(run).push(foe)
  run.rooms[run.at].lostFoes += 1
  return foe
}

export const putLord = (
  run: Run,
  kind: FoeName,
  aside: number,
  above = 0,
): Foe => {
  const lord = crown(put(run, kind, aside, above))
  lord.health = 10_000
  return lord
}

/** It has begun to wind up its trick a moment ago. */
export const atTrick = (foe: Foe): Foe =>
  Object.assign(foe, { mood: "windup", attack: TRICK, moodSteps: 6 })

/** What the hero's knack remembers. */
export const knackIn = <Of extends KnackState["of"]>(
  { hero }: Run,
  of: Of,
): Extract<KnackState, { of: Of }> => {
  if (hero.knack?.of !== of) throw new Error(`This is no ${of}`)
  return hero.knack as Extract<KnackState, { of: Of }>
}
