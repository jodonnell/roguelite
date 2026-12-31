import { type Cut, strips } from "../cuts"
import { box, type Points } from "../shapes"
import type { Cutter } from "../sheet"
import { at } from "./joinery"

/*
 * What can be stood on or bumped into, wherever it isn't of stone. Everything of the
 * kind looks alike in this: it is lit, thick, and has a full edge of lead around it.
 * Places and sizes are in cells.
 */

type Look = Readonly<{
  colors: readonly string[]
  light?: number
  cut?: Cut
  isSoft?: boolean
}>

const EDGE = 8
/** So deep is the front board of a shelf, below its lip of gold. */
const BOARD = 0.64

/** The front board of a ledge from one column to another. */
export const ledge = (
  cut: Cutter,
  [from, to, y]: readonly [number, number, number],
  { colors, light = 0.82, cut: how = strips(0, 116) }: Look,
  high = BOARD,
) =>
  cut(box(at(from), at(y), at(to - from), at(high)), {
    colors,
    light,
    unlit: 0.96,
    cut: how,
    lead: EDGE,
    inner: 3.4,
  })

/** A body of any outline that nobody gets through, in pixels of the room. */
export const body = (
  cut: Cutter,
  points: Points,
  { colors, light = 0.66, cut: how, isSoft }: Look,
) =>
  cut(points, {
    colors,
    light,
    unlit: 0.92,
    ...(how && { cut: how }),
    ...(isSoft && { isSoft }),
    lead: EDGE,
    inner: 3.2,
  })

/** A box that nobody gets through. */
export const block = (
  cut: Cutter,
  [x, y, wide, high]: readonly [number, number, number, number],
  look: Look,
) => body(cut, box(at(x), at(y), at(wide), at(high)), look)
