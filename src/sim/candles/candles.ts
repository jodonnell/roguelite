import type { Box, Direction } from "@/src/sim/body"
import type { Castle } from "@/src/sim/castle"
import type { Run } from "@/src/sim/state"
import type { CandleName } from "./index"
import type { DoorKey } from "./keys"
import { newSoup, type Soup } from "./secondHelping"
import { newWick, type Wick } from "./shortWick"

/** A blow that comes back after a while: see `backtalker.ts`. */
export type Echo = {
  box: Box
  /** Where the hero stood, and which way it hit. */
  x: number
  y: number
  facing: Direction
  damage: number
  /** For how many steps it has been on its way. */
  age: number
}

/** The mouth of the hungry room, and for how many steps it has been open. */
type Jaw = { x: number; y: number; age: number }

/** What the candles that burn at the gate do to a run, and what they remember. */
export type Candles = {
  lit: readonly CandleName[]
  /** The room that the hero was in at the end of the last step. */
  at: number
  /** The rival ringer: what he has got so far, and where he has been. */
  treasurer: { purse: number; seen: number[]; steps: number }
  echoes: Echo[]
  echoRest: number
  /** The hungry room: where it is, and what it does there. */
  guest: {
    room: number
    steps: number
    bites: number
    /** For so many steps it has had enough. */
    sleeps: number
    jaw: Jaw | null
  } | null
  /** The last lord has got up again, so many steps ago. */
  lastWord: number | null
  /** The light of the hero: see `shortWick.ts`. */
  wick: Wick
  /** What is brought to the lords: see `secondHelping.ts`. */
  soup: Soup
  /** The keys to the door of the boss, once they are hidden: see `turnkey.ts`. */
  keys: DoorKey[] | null
}

/**
 * Each candle lets everything in the castle hit harder by this part, and each after
 * it by a little more: who has come so far has more to stand it with.
 */
const HARDER = 0.05
const MORE_EACH = 0.003

/** How many times as hard a hit is with so many of them. */
export const harmBy = (count: number): number =>
  1 + count * (HARDER + count * MORE_EACH)

/** By each candle, foes stand so much more. */
const STURDIER = 0.12

/** How many times as much it takes to fell a foe with so many of them. */
export const sturdinessBy = (count: number): number => 1 + count * STURDIER

export const createCandles = (
  lit: readonly CandleName[],
  { boss }: Castle,
): Candles => ({
  lit,
  at: 0,
  treasurer: { purse: 0, seen: [], steps: 0 },
  echoes: [],
  echoRest: 0,
  // It comes from where the lord sleeps.
  guest: lit.includes("hungryRoom")
    ? { room: boss, steps: 0, bites: 0, sleeps: 0, jaw: null }
    : null,
  lastWord: null,
  wick: newWick(),
  soup: newSoup(),
  keys: null,
})

export const isLit = ({ candles }: Run, name: CandleName): boolean =>
  candles.lit.includes(name)

/** Shows that a candle does something here, as far as this. */
export const tellOf = (
  run: Run,
  candle: CandleName,
  what: string,
  { x, y }: Readonly<{ x: number; y: number }>,
  reach = 60,
) => run.events.push({ type: "candle", candle, what, x, y, reach })
