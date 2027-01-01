import type { Direction } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { FindName } from "./index"
import type { Theme } from "./themes"

type Heard<Type extends GameEvent["type"]> = GameEvent & { type: Type }

/**
 * An odd treasure that changes the rest of a run. They pile up until the hero
 * falls. A find has its own file, and does nothing unless it is in the bag.
 */
export type Find = Readonly<{
  name: string
  /** One funny line about it, which never says what it does. */
  line: string
  /** What it does, in at most 8 plain words. */
  does: string
  /** One more thing that is worth knowing, as short as that. */
  more?: string
  /** The direction that it takes a run into, together with others. */
  theme: Theme
  /** Only this hero is offered it, as it changes what its knack does. */
  hero?: HeroName
  /** Whoever has it is offered no other of this kind. */
  isSole?: boolean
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
  /** Tells whether it takes this hit, so that the hero is not hurt. */
  takes?: (run: Run, harm: Harm) => boolean
  /** Does something when the hero has come into another room. */
  enter?: (run: Run) => void
  /** What it has put into a room comes along into the next. */
  comesAlong?: true
  /** Does something in every step, before the touch of a foe can hurt. */
  meets?: (run: Run) => void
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
  /** What it was, if it was a foe. */
  kind: FoeName | null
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
  /** What the cake gives back that there is instead of a card. */
  health: number
  /** How often one was too dear. */
  refusals: number
  /** For how many steps they have been seen like this. */
  steps: number
}

/** Which blows are crits now, and how many times as much these do. */
type Luck = {
  harm: number
  isSure: boolean
  /** One of three blows is one: which of these three it is, and how many are over. */
  isOneInThree: boolean
  lucky: number
  struck: number
  random: number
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
  crit: Luck
  /** What each of them counts. */
  tallies: Partial<Record<FindName, number>>
  /** What some of them save up, such as harm to do it all at once. */
  saved: Partial<Record<FindName, number>>
  /** The step of the run from which on those that rest can act again. */
  restsUntil: Partial<Record<FindName, number>>
  /** The foes that burn, by number, and for how long they still do. */
  burning: { foe: number; steps: number }[]
  /** What is in the room of this number. */
  things: Thing[]
  at: number
  /** The rooms whose bundle has come out of its chest. */
  opened: number[]
  /** Whether the first part has given its one bundle, from a hall or a chest. */
  hasFirst: boolean
  bundles: Bundle[]
  seller: Seller | null
  offer: Offer | null
  /** Whether up was held in the last step. */
  wasUp: boolean
}
