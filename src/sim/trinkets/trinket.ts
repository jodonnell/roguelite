import type { Body } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { TrinketName } from "./index"

/** A trinket on its way. */
export type Thrown = Body & {
  trinket: TrinketName
  /** How often it has been thrown, with this one. */
  throws: number
  /** For how many steps it has flown. */
  age: number
  /** What it has bounced off, foes and walls. It can be caught after that. */
  bounces: number
  /** What it has just hit, by number, so that it isn't hit twice in a row. */
  struck: number | null
}

/** What the magpie has thrown in this room. */
export type Things = {
  thrown: Thrown[]
}

/** Where a flight comes to its end, if the trinket doesn't go on from there. */
type Meeting = Readonly<{ foe: Foe } | "wall" | "nothing">

/** Something shiny that a foe has on it, and that the magpie takes and throws. */
export type Trinket = Readonly<{
  name: string
  /** How fast it sets out, in pixels per step, and how it falls. */
  speed: number
  gravity: number
  size: number
  /** What it takes from a foe that it hits. */
  damage: number
  /** It meets nothing more after so many steps. */
  lasts: number
  /** Tells whether it goes on. */
  meets: (run: Run, things: Things, one: Thrown, what: Meeting) => boolean
}>

export const tellOf = (
  run: Run,
  what: string,
  force: number,
  { x, y }: Readonly<{ x: number; y: number }>,
) => run.events.push({ type: "knack", hero: "magpie", what, force, x, y })
