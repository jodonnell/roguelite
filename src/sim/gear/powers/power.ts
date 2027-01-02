import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/** A foe on its way into another. */
export type Flight = {
  foe: number
  to: number
  steps: number
  /** All that were in it since the blow. They share this, and each is hit once. */
  struck: number[]
}

/** What the sets remember. Each of these is of one set alone. */
export type Powers = {
  /** A blow of the hero's has met a foe in this step. */
  hasStruck: boolean
  /** Night Porter: standing still, and the door. */
  stillSteps: number
  hasDoor: boolean
  doorRest: number
  /** Late Post. */
  feathers: number
  /** Sunday Bell: for how many steps no blow was struck. */
  heldSteps: number
  /** Lamplighter: where the lamp stands, and for how many more steps. */
  lamp: { room: number; x: number; y: number; steps: number } | null
  lampRest: number
  /** The spell key, as it was a step ago. */
  key: { isDown: boolean; wait: number }
  /** Last Fair: the coins that are ready to be thrown, and a rest between them. */
  coins: number
  coinRest: number
  /** Small Hours: for how long no hit gives any health back. */
  warmRest: number
  /** Skittle Alley: who flies into whom, and whom this dash has hit, by number. */
  flights: Flight[]
  rolled: number[]
  /** Who burns, and for how many more steps. Whom the hero has hit in this room. */
  burning: { foe: number; steps: number }[]
  met: { room: number; foes: number[] }
  /** The hero has dashed, and hasn't hit since. */
  hasDashed: boolean
}

/**
 * What a set does in a fight besides changing the stats. Each of these is called
 * only while two pieces of it or more are worn, and told how many.
 */
export type Power = Readonly<{
  /** In every step, before the hero strikes. */
  step?: (run: Run, count: number) => void
  /** How many times over a blow of the hero's counts. */
  blow?: (run: Run, foe: Foe, count: number) => number
  /** Whether it takes a hit for the hero. */
  takes?: (run: Run, count: number) => boolean
  /** Hears what has happened, once all have moved and hit. */
  hear?: (run: Run, count: number) => void
}>
