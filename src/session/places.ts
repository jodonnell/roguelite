import { type CandleName, candleNames } from "@/src/sim/candles"
import { type DeedName, deedNames } from "@/src/sim/deeds"
import { parts } from "@/src/sim/parts"

/*
 * Where things stand on the pages of the gate and of the chronicle. The keys go from
 * one to the other, and the glass is cut for them. In the stage's pixels.
 */

type Place = Readonly<{ x: number; y: number }>

/** The candles stand on two steps before the gate, by the middle of their feet. */
const LOWER = 6
const UPPER_Y = 470
const LOWER_Y = 716
/** The gate is an arch, so there is less room on the upper one. */
const APART = { upper: 144, lower: 158 }
const MIDDLE_X = 684

export const placeOfCandle = (name: CandleName): Place => {
  const i = candleNames.indexOf(name)
  const isUpper = i < LOWER
  const inRow = isUpper ? LOWER : candleNames.length - LOWER
  const apart = isUpper ? APART.upper : APART.lower
  return {
    x: MIDDLE_X + ((isUpper ? i : i - LOWER) - (inRow - 1) / 2) * apart,
    y: isUpper ? UPPER_Y : LOWER_Y,
  }
}
/** The way in at the front, and one into each part of the castle behind that. */
export type GateDoor = "go" | `go ${number}`
export const gateDoors = parts.map((_, part): GateDoor =>
  part === 0 ? "go" : `go ${part}`,
)
export const isGateDoor = (what: unknown): what is GateDoor =>
  (gateDoors as readonly unknown[]).includes(what)
/** The part of the castle that a door leads into. */
export const partBehind = (door: GateDoor): number => gateDoors.indexOf(door)

/**
 * The castle beside them, cut open: one storey for each part, the first at the ground
 * and the farthest under the roof.
 */
export const CASTLE = { x: 1592, ground: 940, wide: 510 }
/** The first storey is the highest, as whoever sets out is seen best there. */
const HIGH = { ground: 200, above: 110 }
/** All doors are in one line, and beside each is the name of its part. */
const DOOR_ASIDE = -158

/** Where the door into a part stands, by the middle of its sill. */
export const placeOfDoor = (part: number): Place => ({
  x: CASTLE.x + DOOR_ASIDE,
  y: CASTLE.ground - (part > 0 ? HIGH.ground + (part - 1) * HIGH.above : 0),
})
export const storeyHigh = (part: number) =>
  part > 0 ? HIGH.above : HIGH.ground

export const gatePlaces = new Map<CandleName | GateDoor, Place>([
  ...gateDoors.map((door, part) => [door, placeOfDoor(part)] as const),
  ...candleNames.map((name) => [name, placeOfCandle(name)] as const),
])

/** The panes of the chronicle, in rows. */
const WINDOW = { left: 74, top: 150, width: 1254, height: 826 }
const DEED_COLUMNS = 7
const DEED_ROWS = Math.ceil(deedNames.length / DEED_COLUMNS)
export const DEED_PANE = {
  width: WINDOW.width / DEED_COLUMNS,
  height: WINDOW.height / DEED_ROWS,
}
export const DEED_WINDOW = WINDOW

/** The middle of the pane of a deed. A last row that isn't full is in the middle. */
export const placeOfDeed = (name: DeedName): Place => {
  const i = deedNames.indexOf(name)
  const row = Math.floor(i / DEED_COLUMNS)
  const inRow = Math.min(DEED_COLUMNS, deedNames.length - row * DEED_COLUMNS)
  const column = (i % DEED_COLUMNS) + (DEED_COLUMNS - inRow) / 2
  return {
    x: WINDOW.left + (column + 0.5) * DEED_PANE.width,
    y: WINDOW.top + (row + 0.5) * DEED_PANE.height,
  }
}

export const deedPlaces = new Map<DeedName, Place>(
  deedNames.map((name) => [name, placeOfDeed(name)] as const),
)
