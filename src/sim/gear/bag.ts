import { type Keeper, seedRandom } from "@/src/sim/random"
import type { Stats } from "@/src/sim/stats"
import type { Item, PieceName, SetName, Worn } from "./index"
import type { Powers } from "./powers/power"

/** A piece that lies in a room, and can be put on. */
export type Lying = {
  room: number
  /** The middle of its foot. */
  x: number
  y: number
  item: Item
  /** For how many steps it has been seen. */
  age: number
}

/** All that a run knows of gear. */
export type Gear = Keeper & {
  worn: Worn
  lying: Lying[]
  /** Those that this castle has had already. */
  seen: PieceName[]
  /** What the lords had, for the family. */
  spoils: Item[]
  /** What foes have left of themselves. */
  scraps: number
  /** How far the family has come: see `renownOf` in `wardrobe.ts`. */
  renown: number
  /** Nothing lies about in this part. Only its lord has something. */
  isBare: boolean
  /** The family isn't ready for any of it. Not even its lord has something. */
  isUnknown: boolean
  /** How many rooms have been won since the last one that left a piece. */
  dry: number
  /** A champion has fallen in the room of this number, and a piece is due. */
  owed: number | null
  /** The sets that something was seen of in the parts of the castle before. */
  glimpsed: SetName[]
  /** What the sets remember, and the stats that they have made faster. */
  powers: Powers
  hastened: Readonly<{ stats: Stats; by: number }> | null
}

export type GearOptions = Readonly<{
  worn?: Worn
  renown?: number
  isBare?: boolean
  isUnknown?: boolean
}>

/** From numbers of its own, so that a run is as it would be without gear. */
const OWN_NUMBERS = 77

export const createGear = (
  random: number,
  {
    worn = {},
    renown = 0,
    isBare = false,
    isUnknown = false,
  }: GearOptions = {},
): Gear => ({
  random: seedRandom(random + OWN_NUMBERS),
  worn,
  lying: [],
  seen: Object.values(worn).map(({ piece }) => piece),
  spoils: [],
  scraps: 0,
  renown,
  isBare,
  isUnknown,
  dry: 1,
  owed: null,
  glimpsed: [],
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
  },
  hastened: null,
})
