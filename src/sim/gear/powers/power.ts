import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/** What the sets remember. Each of these is of one set alone. */
export type Powers = {
  /** A blow of the hero's has met a foe in this step. */
  hasStruck: boolean
  /** Night Porter: standing still, the door, and what follows when it opens. */
  stillSteps: number
  hasDoor: boolean
  doorRest: number
  flungSteps: number
  /** Late Post. */
  feathers: number
  /** Sunday Bell: for how many steps no blow was struck. */
  heldSteps: number
  /** Lamplighter: where the lamp stands, and for how many more steps. */
  lamp: { room: number; x: number; y: number; steps: number } | null
  lampRest: number
  /** The spell key, as it was a step ago. */
  key: { isDown: boolean; wait: number }
  /** Last Fair: the coins that are ready to be thrown. */
  coins: number
  /** Small Hours: the rooms in which the last breath was spent. */
  warmRest: number
  breaths: number[]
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
  /** What is left of the health that a hit would take. */
  spare?: (run: Run, lost: number, count: number) => number
  /** Hears what has happened, once all have moved and hit. */
  hear?: (run: Run, count: number) => void
}>
