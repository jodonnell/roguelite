import { type Cut } from "../cuts"
import { cutPegs } from "../edges"
import { box, type Points } from "../shapes"
import type { Cutter } from "../sheet"
import { at } from "./joinery"

/*
 * What can be stood on or bumped into, wherever it isn't of stone. What nobody gets
 * through is lit, thick, and has a full edge of lead around it. What one can jump up
 * through has no body at all, but for a few pegs.
 * Places and sizes are in cells.
 */

type Look = Readonly<{
  colors: readonly string[]
  light?: number
  cut?: Cut
  isSoft?: boolean
}>

const EDGE = 8

/** What is seen of a ledge below its edge, from one column to another. */
export const ledge = (
  cut: Cutter,
  [from, to, y]: readonly [number, number, number],
  { colors }: Pick<Look, "colors">,
) => cutPegs(cut, at(from), at(to), at(y), colors)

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
