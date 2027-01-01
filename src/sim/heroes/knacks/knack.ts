import type { HarmfulFind, HarmfulQuirk } from "@/src/sim/feller"
import type { Box, Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { CandleName } from "@/src/sim/candles"
import type { TrapName } from "@/src/sim/traps"
import type { FurnitureName } from "@/src/sim/furniture"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"

/**
 * What a blow was struck with. A "throw" is a weapon on its way without the hero,
 * and a shot is one of the hero's own. "knack" is all that a knack does by itself.
 * A knack hears nothing of what a find, an upgrade, furniture or a found spell
 * strikes by itself, which is a "find", or the two could go on for ever.
 */
export type BlowKind =
  "swing" | "plunge" | "slam" | "throw" | "shot" | "knack" | "find"

/** A blow that is about to land on a foe. A knack can change what it does. */
export type Blow = {
  readonly foe: Foe
  readonly kind: BlowKind
  /** Where it lands, if that isn't right in front of the hero. */
  readonly at?: Box
  damage: number
  direction: Direction
  /** How hard it throws the foe back, as a part of what it usually does. */
  push: number
  /** Neither a guard nor a ward stops it. */
  isMighty: boolean
  /** A guard doesn't stop it. But it is no answer to what a foe is at, as a mighty one is. */
  isPiercing?: boolean
  /** A knack is in it, though the weapon strikes it. */
  isOfKnack?: boolean
  /** It takes health, but neither moves the foe nor stops what it is doing. */
  isLight: boolean
}

/** What is about to hurt the hero, and from which side it comes. */
export type Harm = Readonly<{
  damage: number
  fromX: number
  by:
    | Readonly<
        | { foe: Foe }
        | { shot: Shot }
        | { piece: FurnitureName }
        | { trap: TrapName; isMerciful?: boolean }
        | { candle: CandleName }
        | { quirk: HarmfulQuirk }
        | { find: HarmfulFind }
      >
    | "spikes"
    | "other"
}>

/**
 * What only one hero can do, with a button of its own. `State` is all that it
 * keeps, as plain data in `hero.knack`. In each step of a run these come in this
 * order: `step`, `move`, what is hit and what hurts, and `after`. None of them is
 * called while all stands still, or once the run is over.
 */
export type Knack<State> = Readonly<{
  create: (stats: Readonly<Stats>) => State
  /**
   * First in each step, when the buttons are read and the hero has not moved yet.
   * `hero.spellWait` is above 0 while a press still waits: set it to 0 to take it.
   * `startMove(hero, "knack")` takes the hero over, until it starts another move.
   */
  step?: (state: State, run: Run) => void
  /** Steers while the hero's move is "knack". It falls and lands by itself. */
  move?: (state: State, run: Run) => void
  /** Last in each step, when all has moved and hit. */
  after?: (state: State, run: Run) => void
  /** A blow of the hero's is about to land, and can still be changed. */
  strike?: (state: State, run: Run, blow: Blow) => void
  /** It has landed, and was not stopped. The foe may have fallen by it. */
  hit?: (state: State, run: Run, blow: Readonly<Blow>) => void
  felled?: (state: State, run: Run, foe: Foe) => void
  /** Tells whether the knack takes this for the hero, who is then not hurt. */
  takes?: (state: State, run: Run, harm: Harm) => boolean
  hurt?: (state: State, run: Run, harm: Harm) => void
  /** The hero touches a foe that does not strike, and so does it no harm. */
  meets?: (state: State, run: Run, foe: Foe) => void
  /** It came down on its feet, or with the weapon first if it `hasSlammed`. */
  landed?: (state: State, run: Run) => void
  enteredRoom?: (state: State, run: Run) => void
}>
