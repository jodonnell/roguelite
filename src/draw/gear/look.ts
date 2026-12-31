import { limb } from "@/src/draw/glass/shapes"
import { pane } from "@/src/draw/finds/look"
import type { Glass } from "@/src/draw/glass/paintPart"
import type { PieceName } from "@/src/sim/gear"

/** The panes of a piece that are of its tier's metal. */
export type Metal = readonly string[]

/**
 * What a set looks like. Each piece is painted within 90 of 0, 0 each way, and its
 * metal is that of its tier, so that one sees at once how fine it is.
 */
export type SetLook<Names extends PieceName> = Readonly<{
  /** The sign of the set, for places where there is no room for more. */
  badge: Glass
  pieces: Readonly<Record<Names, (metal: Metal) => Glass>>
}>

/**
 * A ring to knock with, or to hang something from. It is open at `seam`, by a
 * hair: put that where something else lies on it.
 */
export const ringOf = (
  x: number,
  y: number,
  radius: number,
  thick: number,
  seam = Math.PI,
): readonly number[] =>
  limb(
    Array.from({ length: 21 }, (_, i) => {
      const way = seam + (i / 20) * Math.PI * 2
      return [x + Math.sin(way) * radius, y - Math.cos(way) * radius]
    }).flat(),
    [thick],
  )

/** A hand in a glove, shut, with its four fingers to the right. */
export const fistIn = ([base, bright, dim]: readonly string[]): Glass => [
  pane([-54, 24, -46, -20, -22, -44, 14, -44, 24, 30, -20, 42], [base, dim], {
    cut: (x, y) => (x * 0.5 + y < -8 ? 0 : 1),
    light: 1.2,
  }),
  ...[-36, -14, 8, 29].map((y, i) =>
    pane(
      limb([4, y, 26, y - 1, 46 - Math.abs(i - 1) * 4, y], [10, 12, 9]),
      [i % 2 ? bright : base],
      { light: 1.3, outer: 6 },
    ),
  ),
  pane(limb([-34, 0, -8, 12, 24, 14], [10, 13, 10]), bright, {
    light: 1.45,
    outer: 7,
  }),
]
