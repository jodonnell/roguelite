import type { Castle } from "./castle"
import type { GameEvent } from "./events"
import type { Foe } from "./foes/foe"
import type { Grid } from "./grid"
import type { Hero } from "./hero"
import type { Side } from "./rooms/template"
import type { Stats } from "./stats"

/** A room as it is now. It stays so while the hero is elsewhere. */
export type Room = {
  grid: Grid
  isVisited: boolean
  foes: Foe[]
}

/** One heir's way through one castle. Each step changes it in place. */
export type Run = {
  /** The random numbers' state. */
  random: number
  stats: Stats
  castle: Castle
  /** One for each room of the castle. */
  rooms: Room[]
  /** The number of the room that the hero is in. */
  at: number
  enteredBy: Side | null
  hero: Hero
  /** What happened in the last step. */
  events: GameEvent[]
}
