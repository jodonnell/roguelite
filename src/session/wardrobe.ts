import {
  type PieceName,
  pieceNames,
  pieceOf,
  setNames,
  setOf,
} from "@/src/sim/gear"
import { type Slot, SLOTS } from "@/src/sim/gear/piece"
import { GO_PLACE } from "./feathers"

/*
 * Where all is on the page of the wardrobe: a cabinet with a column for each set,
 * and a shelf for each place where something is worn. In the stage's pixels.
 */

type Place = Readonly<{ x: number; y: number }>

/** Its compartments, the first of which has its left top here. */
export const CABINET = { x: 176, y: 178, width: 141, height: 160 }

/** What can be chosen: a piece, or one of the two ways on. */
export type WardrobeChoice = PieceName | "go" | "hen"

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
])
