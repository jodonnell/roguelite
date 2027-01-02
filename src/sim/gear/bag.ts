import { type Keeper, seedRandom } from "@/src/sim/random"
import type { Stats } from "@/src/sim/stats"
import type { WeaponName } from "@/src/sim/weapons"
import type { Print } from "./arms"
import type { PieceName, Worn } from "./index"
import type { Powers } from "./powers/power"

/** A blueprint that hangs in a room, for whoever comes by. */
export type Lying = {
  room: number
  /** The middle of its foot. */
  x: number
  y: number
  item: Print
  /** For how many steps it has been seen. */
  age: number
}

/** The finest tier that a family knows of each piece, as a blueprint or made. */
export type KnownPrints = Readonly<Partial<Record<PieceName, number>>>

/** All that a run knows of gear. */
export type Gear = Keeper & {
  /** What the heir has set out in, and has on until the end. */
  worn: Worn
  lying: Lying[]
  /** The blueprints that the hero carries. They are lost if it falls. */
  prints: Print[]
  /** What this run has had already. */
  seen: PieceName[]
  /** What the family knows, or null if it isn't ready for any of it. */
  known: KnownPrints | null
  /** The weapons that it has the blueprints of. */
  arms: readonly WeaponName[]
  /** The room that leaves the blueprint of this part once it is won, if one does. */
  due: number | null
  /** What the sets remember, and the stats that they have made faster. */
  powers: Powers
  hastened: Readonly<{ stats: Stats; by: number }> | null
}

export type GearOptions = Readonly<{
  worn?: Worn
  known?: KnownPrints | null
  arms?: readonly WeaponName[]
}>

/** From numbers of its own, so that a run is as it would be without gear. */
const OWN_NUMBERS = 77

export const createGear = (
  random: number,
  { worn = {}, known = {}, arms = [] }: GearOptions = {},
): Gear => ({
  random: seedRandom(random + OWN_NUMBERS),
  worn,
  lying: [],
  prints: [],
  seen: [],
  known,
  arms,
  due: null,
  powers: {
    hasStruck: false,
    stillSteps: 0,
    hasDoor: false,
    doorRest: 0,
    feathers: 0,
    heldSteps: 0,
    lamp: null,
    lampRest: 0,
    key: { isDown: false, wait: 0 },
    coins: 0,
    coinRest: 0,
    warmRest: 0,
    flights: [],
    rolled: [],
    burning: [],
    met: { room: -1, foes: [] },
    hasDashed: false,
  },
  hastened: null,
})
