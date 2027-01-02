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
  /** It was taken out of a blow, and has not been thrown since. */
  isHot: boolean
  /** Whom it goes back to, by number, as long as it is hot. */
  target?: number
  /** It only flies along with another, and does nothing but hit. */
  isMore?: boolean
  /** The jars and chests that it has met since then. */
  broken: number[]
}

/** A trinket that has come to where it does what it does. */
export type Lying = {
  trinket: TrinketName
  /** The floor under it, or its middle if it hangs in the air. */
  x: number
  y: number
  age: number
}

/** What the magpie has thrown in this room. */
export type Things = {
  thrown: Thrown[]
  lying: Lying[]
  /** For how many blows more a foe pays, and in how many steps again. */
  debts: Record<number, { blows: number; rest: number }>
  /** Those that come back into the collar by themselves. */
  returned: Thrown[]
  /** Where something pulls the magpie to, for so many steps more. */
  pull: { foe: number | null; x: number; y: number; steps: number } | null
}

/** Where a flight comes to its end, if the trinket doesn't go on from there. */
type Meeting = Readonly<{ foe: Foe }> | "wall" | "edge" | "nothing"

/** Something shiny that a foe has on it, and that the magpie takes and throws. */
export type Trinket = Readonly<{
  name: string
  /** How fast it sets out, in pixels per step, and how it falls. */
  speed: number
  gravity: number
  /** What is thrown straight ahead goes up a little first, this fast. */
  up?: number
  size: number
  /** What it takes from a foe that it hits. */
  damage: number
  /** It meets nothing more after so many steps. */
  lasts: number
  /** On its way up it meets the platforms, which others fly through. */
  hooksEdges?: boolean
  /** Tells whether it goes on. */
  meets: (run: Run, things: Things, one: Thrown, what: Meeting) => boolean
  /** What it does where it lies, and for how many steps at most. */
  lies?: Readonly<{
    steps: number
    /** Tells whether it goes on. */
    step: (run: Run, things: Things, one: Lying) => boolean
  }>
}>

export const lay = (
  { lying }: Things,
  trinket: TrinketName,
  x: number,
  y: number,
) => lying.push({ trinket, x, y, age: 0 })

export const tellOf = (
  run: Run,
  what: string,
  force: number,
  { x, y }: Readonly<{ x: number; y: number }>,
) => run.events.push({ type: "knack", hero: "magpie", what, force, x, y })
