import { type CandleName, candleNames } from "@/src/sim/candles"
import { type DeedName, deedNames } from "@/src/sim/deeds"

/*
 * Where things stand on the pages of the gate and of the chronicle. The keys go from
 * one to the other, and the glass is cut for them. In the stage's pixels.
 */

type Place = Readonly<{ x: number; y: number }>

/** The candles stand on two steps before the gate, by the middle of their feet. */
const LOWER = 5
const UPPER_Y = 470
const LOWER_Y = 716
const APART = 188
const FIRST_X = 308

export const placeOfCandle = (name: CandleName): Place => {
  const i = candleNames.indexOf(name)
  return {
    x: FIRST_X + (i % LOWER) * APART,
    y: i < LOWER ? UPPER_Y : LOWER_Y,
  }
}
/** The gate itself, beside them. */
export const GATE_PLACE: Place = { x: 1562, y: 700 }

export const gatePlaces = new Map<CandleName | "go", Place>([
  ["go", GATE_PLACE],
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
