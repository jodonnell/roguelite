import type { Direction } from "@/src/sim/body"
import type { Worn } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { WeaponName } from "@/src/sim/weapons"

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
  slam: { steps: number; struck: number[] } | null
  /** The weapon he has found and what he wears, with which this was so. */
  weapon: WeaponName | null
  worn: Worn
  /** What its bearer was with it, and what he is without. */
  before: Lent
  since: Lent
}

/** Somebody whom he has let in, on the way out behind him. */
type Guest = {
  foe: number
  steps: number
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
  guest: Guest | null
  ride: Ride | null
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
