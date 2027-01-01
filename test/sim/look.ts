import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/* What tests ask of a run again and again. */

export const foesOf = (run: Run): Foe[] => run.rooms[run.at].foes
/** The first of them, where there is only one. */
export const foeOf = (run: Run): Foe => foesOf(run)[0]

/** Whether the hero does nothing that it would have to end first. */
export const isFree = ({ hero }: Run) => hero.move === "free"
/** The same, and the game doesn't stand still after a blow either: it hears a key. */
export const isReady = (run: Run) => isFree(run) && run.freeze === 0

/** What a knack, or the weapon of a hero, has told of itself. */
export const knacksIn = (events: readonly GameEvent[]) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))
export const craftsIn = (events: readonly GameEvent[]) =>
  events.flatMap((event) => (event.type === "craft" ? [event.what] : []))
