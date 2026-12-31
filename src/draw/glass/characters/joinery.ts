import { CELL } from "@/src/sim/grid"
import { strips } from "../cuts"
import { scatter } from "../noise"
import { box, limb, type Points } from "../shapes"
import type { Cutter } from "../sheet"

/*
 * What several rooms are built with. Places and sizes are in cells, as in the
 * pictures of the rooms.
 */

export const at = (cells: number) => cells * CELL

/** Points in cells, as x and y by turns. */
export const cells = (points: readonly number[]): Points => points.map(at)

/** Nothing but a window gets brighter than this. */
const BRIGHTEST = 0.88

/**
 * Paints a wall that wakes up: once its room is won, it is so many times as bright. As
 * long as there are foes, it is just as dark as it would be without this.
 */
export const waking =
  (paint: (cut: Cutter) => void, by = 1.55) =>
  (cut: Cutter) =>
    paint((points, glass) => {
      const { light = 0.5, unlit = 0.5 } = glass
      const wake = (value: number) =>
        Math.max(value, Math.min(BRIGHTEST, value * by))
      cut(points, {
        ...glass,
        light:
          typeof light === "number" ? wake(light) : (x, y) => wake(light(x, y)),
        unlit: unlit / by,
      })
    })

type Timber = Readonly<{
  colors: readonly string[]
  light?: number
  /** How much of its light it has while the room is lost. */
  unlit?: number
}>

/** A piece of wood, with its grain along it. */
export const board = (
  cut: Cutter,
  [x, y, w, h]: readonly [number, number, number, number],
  { colors, light = 0.42, unlit = 0.72 }: Timber,
) =>
  cut(box(at(x), at(y), at(w), at(h)), {
    colors,
    light,
    unlit,
    cut: w > h ? strips(0, 124) : strips(Math.PI / 2, 110),
    lead: 5.5,
  })

/** A beam from one place to another, for all that props something up. */
export const beam = (
  cut: Cutter,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  thick: number,
  { colors, light = 0.38, unlit = 0.72 }: Timber,
) =>
  cut(limb(cells([x1, y1, x2, y2]), [at(thick) / 2]), {
    colors,
    light,
    unlit,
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

/** Books that stand on something, and lean on each other here and there. */
export const books = (
  cut: Cutter,
  [from, to, y]: readonly [number, number, number],
  high: number,
  colors: readonly string[],
  light = 0.36,
) => {
  const seed = Math.round(from * 7 + y * 13)
  let x = at(from)
  for (let i = 0; ; i += 1) {
    const wide = 24 + scatter(i, seed) * 26
    const lean = scatter(i, seed + 1) > 0.86 ? 18 : 0
    if (x + wide + lean > at(to)) return
    const top = at(y) - at(high) * (0.68 + 0.32 * scatter(i, seed + 2))
    const color = colors[Math.floor(scatter(i, seed + 3) * colors.length)]
    cut([x + lean, top, x + lean + wide, top, x + wide, at(y), x, at(y)], {
      colors: [color],
      light,
      unlit: 0.66,
      cut: (_, row) => (row < top + 26 ? 1 : row > at(y) - 30 ? 1 : 0),
      lead: 3.8,
      inner: 2.2,
    })
    x += wide + lean + 3
  }
}
