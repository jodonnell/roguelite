import { standIn } from "@/test/sim/standIn"
import { freshSpell } from "@/src/sim/conjure"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import type { SpellName } from "@/src/sim/spells"
import type { Deed } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { play, playUntil, runIn } from "@/test/sim/play"
export { foeOf } from "../look"
import { foeOf } from "../look"

export const LONG_HEALTH = 10_000

/** A long hall with a candleback in it, some way from the hero. */
export const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..........@......c............#
################################
`
export const EMPTY = HALL.replace("c", ".")

/** A run by a hero that holds this spell, ready to be cast. Its foes do nothing. */
export const holding = (
  name: SpellName,
  picture = HALL,
  stats: Partial<Stats> = {},
): Run => {
  const run = runIn(picture, { stats })
  run.spell = freshSpell(name)
  for (const foe of run.rooms[run.at].foes) {
    if (foe.kind === "candleback") standIn(foe)
    foe.mood = "rest"
    foe.moodSteps = -100_000
    foe.health = LONG_HEALTH
  }
  return run
}

/** Puts this foe into the room, and no other. It does nothing by itself. */
export const quietFoe = (run: Run, ...foes: Foe[]) => {
  for (const foe of foes) {
    foe.mood = "rest"
    foe.moodSteps = -100_000
    foe.health = LONG_HEALTH
    // Some fall in from above, and nothing hurts them until then.
    foe.y = foe.homeY
    foe.safeSteps = 0
  }
  run.rooms[run.at].foes = foes
}

/** Casts another spell than the last one, as soon as the hero can. */
export const castNext = (run: Run, name: SpellName) => {
  run.spell = freshSpell(name)
  run.pocket = null
  playUntil(run, ({ hero, freeze }) => hero.move === "free" && freeze === 0)
  return cast(run)
}

export const lostBy = (run: Run) => LONG_HEALTH - foeOf(run).health

/** Presses the key once, and lets it go. */
export const cast = (run: Run, keys: Parameters<typeof play>[1] = {}) => [
  ...play(run, { ...keys, conjure: true }, 1),
  ...play(run, keys, 1),
]

export const deedsOf = (events: readonly GameEvent[]): Deed[] =>
  events.flatMap((event) => (event.type === "spell" ? [event.deed] : []))

export const thingsOf = (run: Run, look: string) =>
  run.conjured.filter((thing) => thing.look === look)
