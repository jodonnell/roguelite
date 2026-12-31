import { freshSpell } from "@/src/sim/conjure"
import type { GameEvent } from "@/src/sim/events"
import type { SpellName } from "@/src/sim/spells"
import type { Deed } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { play, runIn } from "@/test/sim/play"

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
    foe.mood = "rest"
    foe.moodSteps = -100_000
    foe.health = LONG_HEALTH
  }
  return run
}

export const foeOf = (run: Run) => run.rooms[run.at].foes[0]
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
