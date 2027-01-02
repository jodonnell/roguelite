import { limb } from "../glass/shapes"
import { coronet, dress, gilded, GOLD } from "./dress"

const BLUE = "#2f58d8"
const DEEP = "#2a3f9a"

/** Half of a mustache, that hangs from 0, 0 and curls up. */
const whisker = (way: 1 | -1) => ({
  points: limb(
    [0, 0, way * 14, 9, way * 26, 6, way * 32, -7, way * 26, -13],
    [8, 9, 7, 4.5, 3],
  ),
  colors: [GOLD],
  light: 1.15,
  outer: 4,
  painted: gilded(),
})

/** A knight among books: gilt corners, a crown, and a mustache of gold wire. */
export const biter = dress("biter", {
  crown: "crown",
  colors: {
    "#74203a": BLUE,
    "#e89058": "#7ac8ff",
    "#2a0a46": "#1a1468",
  },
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
    strike: { pose: { mustache: { turn: 0.2, y: 4 } } },
    rest: {
      pose: { crown: { turn: 0.35, x: 6 }, mustache: { turn: 0.25, y: 6 } },
    },
  },
  fits: 0.88,
  glow: { color: "#3a5ad8", floor: "#8ab8ff" },
  splinters: [BLUE, "#fff0c4", DEEP, GOLD, "#fffbe6"],
})
