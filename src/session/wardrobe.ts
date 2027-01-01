import {
  type PieceName,
  pieceNames,
  pieceOf,
  setNames,
  setOf,
} from "@/src/sim/gear"
import { type Slot, SLOTS } from "@/src/sim/gear/piece"
import type { HeroName } from "@/src/sim/heroes"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponsOf } from "@/src/sim/weapons/rack"
import { GO_PLACE } from "./feathers"

/*
 * Where all is on the page of the wardrobe: a cabinet with a column for each set,
 * and a shelf for each place where something is worn. In the stage's pixels.
 */

type Place = Readonly<{ x: number; y: number }>

/** Its compartments, the first of which has its left top here. */
export const CABINET = { x: 176, y: 178, width: 141, height: 132 }

/** Under them is the rack with the weapons of the ringer: its own, and the two to be made. */
export const RACK = {
  x: 176,
  y: 850,
  width: CABINET.width * setNames.length,
  height: 134,
}
export const RACK_PLACES = ["ownWeapon", "firstWeapon", "secondWeapon"] as const
export type RackPlace = (typeof RACK_PLACES)[number]
/** In each of them lies one weapon, from side to side. */
export const RACK_CELL = RACK.width / RACK_PLACES.length

export const placeInRack = (name: RackPlace): Place => ({
  x: RACK.x + (RACK_PLACES.indexOf(name) + 0.5) * RACK_CELL,
  y: RACK.y + RACK.height / 2,
})
export const isRackPlace = (what: unknown): what is RackPlace =>
  (RACK_PLACES as readonly unknown[]).includes(what)

/** What lies there for this hero, or null for its own weapon. */
export const weaponAt = (
  place: RackPlace,
  hero: HeroName,
): WeaponName | null | undefined =>
  place === "ownWeapon" ? null : weaponsOf(hero)[RACK_PLACES.indexOf(place) - 1]

/** What can be chosen: a piece, a weapon, or one of the two ways on. */
export type WardrobeChoice = PieceName | RackPlace | "go" | "hen"

export const placeInCabinet = (column: number, shelf: number): Place => ({
  x: CABINET.x + (column + 0.5) * CABINET.width,
  y: CABINET.y + (shelf + 0.5) * CABINET.height,
})

export const shelfOf = (slot: Slot): number => SLOTS.indexOf(slot)

export const placeOfPiece = (name: PieceName): Place =>
  placeInCabinet(setNames.indexOf(setOf(name)), shelfOf(pieceOf(name).slot))

/** The way back to the hen. */
export const HEN_PLACE: Place = { x: 84, y: 1008 }

/** Everything on it that can be chosen. */
export const wardrobePlaces: ReadonlyMap<WardrobeChoice, Place> = new Map<
  WardrobeChoice,
  Place
>([
  ["go", GO_PLACE],
  ["hen", HEN_PLACE],
  ...pieceNames.map((name) => [name, placeOfPiece(name)] as const),
  ...RACK_PLACES.map((name) => [name, placeInRack(name)] as const),
])
