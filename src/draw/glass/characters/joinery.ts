import { CELL } from "@/src/sim/grid"
import { strips } from "../cuts"
import { box, limb, type Points } from "../shapes"
import type { Cutter } from "../sheet"

/*
 * What several rooms are built with. Places and sizes are in cells, as in the
 * pictures of the rooms.
 */

export const at = (cells: number) => cells * CELL

/** Points in cells, as x and y by turns. */
export const cells = (points: readonly number[]): Points => points.map(at)

type Timber = Readonly<{ colors: readonly string[]; light?: number }>

/** A piece of wood, with its grain along it. */
export const board = (
  cut: Cutter,
  [x, y, w, h]: readonly [number, number, number, number],
  { colors, light = 0.42 }: Timber,
) =>
  cut(box(at(x), at(y), at(w), at(h)), {
    colors,
    light,
    unlit: 0.72,
    cut: w > h ? strips(0, 124) : strips(Math.PI / 2, 110),
    lead: 5.5,
  })

/** A beam from one place to another, for all that props something up. */
export const beam = (
  cut: Cutter,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  thick: number,
  { colors, light = 0.38 }: Timber,
) =>
  cut(limb(cells([x1, y1, x2, y2]), [at(thick) / 2]), {
    colors,
    light,
    unlit: 0.72,
    lead: 5,
  })
