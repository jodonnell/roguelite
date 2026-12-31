import type { Direction } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import type { FindName } from "./index"

/**
 * What one does to get something out of a find. Of the cards that are offered, no
 * two are about the same.
 */
type About =
  | "blows"
  | "cakes"
  | "dashes"
  | "falls"
  | "gold"
  | "jars"
  | "knack"
  | "luck"
  | "plunges"
  | "shots"
  | "spells"
  | "unhurt"
  | "wins"
  | "wounds"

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
  about: About
  /** Does something once, when it is found. */
  found?: (run: Run) => void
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
  /** It can do nothing just now, and is shown dark. */
  isOut?: (run: Run) => boolean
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
  /** How old it was when it began what it is about now, if it is about anything. */
  since: number | null
}

/** What a chest or a boss had in it: finds, to choose one from. */
export type Bundle = {
  room: number
  /** The middle of its foot. */
  x: number
  y: number
  /** For how many steps it has been seen. */
  age: number
  /** How many of its cards may be taken, if it is more than one. */
  picks?: number
}

/** Somebody who sells finds. */
export type Seller = {
  room: number
  x: number
  y: number
  /** What she has, once somebody has asked. */
  stock: FindName[]
  sold: number
  /** For how many steps her umbrella has been open. */
  openSteps: number
}

/** The cards that are looked at now. */
export type Offer = {
  cards: FindName[]
  /** One of the cards, or as many as there are for what is below them. */
  chosen: number
  /** How many may still be taken. */
  picks: number
  /** The bundle that they come from, unless they are for sale. */
  bundle: Bundle | null
  isShop: boolean
  /** What there is instead of a card. */
  gold: number
  /** How often one was too dear. */
  refusals: number
  /** For how many steps they have been seen like this. */
  steps: number
}

/** All that a run's finds have to remember. */
export type Finds = {
  /** The bag, in the order in which they were found. */
  has: FindName[]
  /**
   * How much harder and farther the hero's own blows hit now. Finds multiply these
   * in each step, as they are 1 again before it.
   */
  force: number
  stretch: number
  /** What each of them counts. */
  tallies: Partial<Record<FindName, number>>
  /** What some of them save up, such as harm to do it all at once. */
  saved: Partial<Record<FindName, number>>
  /** The step of the run from which on those that rest can act again. */
  restsUntil: Partial<Record<FindName, number>>
  /** What is in the room of this number. */
  things: Thing[]
  at: number
  /** The rooms whose bundle has come out of its chest. */
  opened: number[]
  bundles: Bundle[]
  seller: Seller | null
  offer: Offer | null
  /** Whether up was held in the last step. */
  wasUp: boolean
}
