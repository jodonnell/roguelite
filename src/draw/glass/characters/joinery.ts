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

/** A shelf that one stands on, held up by brackets on the wall. */
export const shelf = (
  cut: Cutter,
  from: number,
  to: number,
  y: number,
  wood: Timber,
) => {
  for (const [x, way] of [
    [from + 0.5, 1],
    [to - 0.5, -1],
  ]) {
    cut(cells([x, y + 0.3, x + way * 0.85, y + 0.3, x, y + 1.15]), {
      colors: wood.colors,
      light: 0.34,
      unlit: 0.72,
      lead: 5,
    })
  }
  board(cut, [from, y, to - from, 0.36], { light: 0.5, ...wood })
}
