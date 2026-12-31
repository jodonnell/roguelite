import type { Direction } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { FindName } from "./index"

type Heard<Type extends GameEvent["type"]> = GameEvent & { type: Type }

/**
 * An odd treasure that changes the rest of a run. They pile up until the hero
 * falls. A find has its own file, and does nothing unless it is in the bag.
 */
export type Find = Readonly<{
  name: string
  /** One funny line about it. */
  line: string
  /** What it does, in plain words. If it has a price, that is in here too. */
  does: string
  /** Changes the hero's stats, once, when it is found. */
  change?: (stats: Stats) => void
  /** Does something when this happens. `isOwn` says that no find did it. */
  on?: Readonly<{
    [Type in GameEvent["type"]]?: (
      run: Run,
      event: Heard<Type>,
      isOwn: boolean,
    ) => void
  }>
  /** Does something in every step. */
  step?: (run: Run) => void
  /** Moves one of the things it has put into the room by a step. */
  move?: (run: Run, thing: Thing) => void
  /** How many of something it has ready, to be shown with it. */
  count?: (run: Run) => number
  /** It has done all it can do in this run. */
  isSpent?: (run: Run) => boolean
}>

/** Something that a find has put into the room, such as steam or an egg. */
export type Thing = {
  find: FindName
  /** Its middle. */
  x: number
  y: number
  wasX: number
  wasY: number
  /** How far it gets from its middle. */
  reach: number
  facing: Direction
  /** For how many steps it has been there, and after how many it is gone. */
  age: number
  lasts: number
  /** The foe that it is meant for, by number. */
  foe: number | null
  /** What it takes from a foe, if that was settled when it was made. */
  damage: number
  /** Whom it has hit already, by number. */
  struck: number[]
}

/** All that a run's finds have to remember. */
export type Finds = {
  /** The bag, in the order in which they were found. */
  has: FindName[]
  /** The stats that they have changed: other ones have to be changed again. */
  changed: Stats | null
  /** What each of them counts. */
  tallies: Partial<Record<FindName, number>>
  /** What is in the room of this number. */
  things: Thing[]
  at: number
}
