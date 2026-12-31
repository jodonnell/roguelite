import { limb } from "../glass/shapes"
import { coronet, DARK_GOLD, dress, GOLD } from "./dress"

const BLUE = "#3f6ff0"
const DEEP = "#2a3f9a"

/** Half of a mustache, that hangs from 0, 0 and curls up. */
const whisker = (way: 1 | -1) => ({
  points: limb(
    [0, 0, way * 14, 9, way * 26, 6, way * 32, -7, way * 26, -13],
    [8, 9, 7, 4.5, 3],
  ),
  colors: [way > 0 ? GOLD : DARK_GOLD],
  light: 1.2,
  outer: 4,
})

/** A knight among books: gilt corners, a crown, and a mustache of gold wire. */
export const biter = dress("biter", {
  colors: { "#e0486a": BLUE, "#a02a52": DEEP },
  parts: {
    crown: {
      on: "upper",
      at: [24, -31],
      late: 0.12,
      hops: 0.3,
      glass: coronet(44, 34, 3, "#c86aff"),
    },
    mustache: {
      on: "upper",
      at: [100, -8],
      late: 0.35,
      glass: [whisker(-1), whisker(1)],
    },
  },
  poses: {
    windup: { pose: { mustache: { turn: -0.35 } } },
    strike: { pose: { mustache: { turn: 0.3 } } },
    rest: { pose: { crown: { turn: 0.35, x: 6 }, mustache: { turn: 0.5 } } },
  },
  fits: 0.88,
  splinters: [BLUE, "#fff0c4", DEEP, GOLD, "#ffffff"],
})
