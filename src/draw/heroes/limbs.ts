import type { Glass } from "../glass/paintPart"

/** A sleeve that gets thinner, and a mitt at its end. */
export const armOf = (sleeve: string, hand: string, wide = 1): Glass => [
  {
    points: [
      -10,
      -11 * wide,
      12,
      -13 * wide,
      40,
      -10 * wide,
      40,
      10 * wide,
      12,
      13 * wide,
      -10,
      11 * wide,
    ],
    colors: [sleeve],
    cut: (x) => (x < 14 ? 0 : 1),
  },
  {
    points: [35, -8, 46, -11, 57, -6, 59, 4, 50, 11, 37, 9],
    colors: [hand],
  },
]

/** A leg, and a boot in the same color or in another. */
export const legOf = (boot: string, leg = boot): Glass => [
  {
    points: [-11, -8, 11, -8, 12, 18, -13, 18],
    colors: [leg],
  },
  {
    points: [-13, 13, 12, 13, 27, 23, 30, 36, 27, 40, -12, 40],
    colors: [boot],
  },
]
