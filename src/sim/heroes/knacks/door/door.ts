import type { Direction } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"

export type Place = Readonly<{ x: number; y: number }>

/** What a hero is otherwise at while the door is out of his hands. */
export type Lent = Pick<
  Stats,
  | "speed"
  | "weight"
  | "dashes"
  | "jumpSpeed"
  | "airControl"
  | "gravity"
  | "dashRest"
  | "steadiness"
>

/** A door that stands somewhere, or hangs in the air. */
export type Door = {
  /** The middle of its foot. */
  x: number
  y: number
  /** For how many steps it has stood there. */
  age: number
  /** How far it is wound up: once for each slam that landed. */
  turns: number
  /** Steps until it can be turned again. */
  turnRest: number
  /** He has called it: for how many steps, and whom it has hit. */
  slam: { steps: number; struck: number[]; spins: number } | null
  /** It is on its way to him: how fast, and over whom it has gone. */
  comes: { steps: number; speed: number; struck: number[] } | null
  /** So far it slides in this step, since he has run into it. */
  shove: number
  /** The stats that were changed. Whatever he takes up or puts on makes new ones. */
  stats: Stats
  /** What its bearer was with it, and what he is without. */
  before: Lent
  since: Lent
}

/** Somebody whom he has let in, on the way out behind him. */
type Guest = {
  foe: number
  steps: number
  /** For so many steps nothing slows it down. */
  carried: number
  damage: number
  struck: number[]
}

/** He lies on his door, and off it goes. */
type Ride = { steps: number; way: Direction; struck: number[] }

export type DoorwardKnack = {
  of: "doorward"
  /** Where he has set it down, if he has. */
  door: Door | null
  /** It was wound up all the way when he last came out of it. */
  wasWound: boolean
  guests: Guest[]
  /** Whom his door has locked up, for how long, and where it was before. */
  kept: { foe: number; steps: number; x: number; y: number }[]
  /** Whom his hatch has thrown up, and for how long. Who is too heavy stays on it. */
  flung: { foe: number; steps: number; isHeavy?: boolean }[]
  ride: Ride | null
  /** His hatch has shot him up: for how long, and into whom. */
  cork: { steps: number; struck: number[] } | null
}

export const tell = (
  run: Run,
  what: string,
  force: number,
  { x, y }: Place,
) => {
  run.events.push({ type: "knack", hero: "doorward", what, force, x, y })
}

/** How high up he and all that belongs to him has its middle. */
export const MIDDLE = 64

/** Whether he fights with the door itself. It is on his back otherwise. */
export const isDoorInHand = ({ weapon }: Run, { door }: DoorwardKnack) =>
  door === null && weapon === null
