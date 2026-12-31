import { NO_LEAD } from "../foes/pieces"
import { along, ring, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { dress, gem, gilded, GOLD, PEARL } from "./dress"

const LILAC = "#8a58e8"
const PALE = "#e8ccff"
const DEEP = "#5a3ab8"
const FLAME = "#ffa92e"

const taper: Glass = [
  {
    points: [-7, 0, -8, -13, 0, -36, 8, -13, 7, 0, 0, 3],
    colors: ["#ff9a1e"],
    light: 1.7,
    outer: NO_LEAD,
    painted: {
      deep: "#ff5a0a",
      high: "#ffd84a",
      relief: 0.6,
      strokes: [wash([0, -2, 0, -9, 0, -16], 6, 0.9, "#fff0a0")],
    },
  },
]

/** Somebody's aunt, in pearls, with a branched candlestick for a crown. */
export const puddlewick = dress("puddlewick", {
  crown: "crown",
  colors: {
    "#ee5c78": LILAC,
    "#ffb48c": "#eab8ff",
    "#8a2468": "#2c1c80",
    "#8a1e58": "#2c1a72",
    "#b02e70": DEEP,
    "#ffd2c4": PALE,
    "#c06a86": "#7a58b8",
  },
  parts: {
    pearls: {
      on: "trunk",
      at: [2, 0],
      late: 0.2,
      hangs: true,
      hops: 0.3,
      glass: Array.from({ length: 7 }, (_, i) => {
        const part = i / 3 - 1
        return gem(part * 38, 5 - part * part * 12, i === 3 ? 9 : 7, PEARL)
      }),
    },
    crown: {
      on: "head",
      at: [0, -16],
      late: 0.08,
      glass: [
        {
          points: [
            -38, -18, -32, -18, -31, -6, -18, 0, 0, 2, 18, 0, 31, -6, 32, -18,
            38, -18, 42, 2, 24, 12, 0, 14, -24, 12, -42, 2,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.15,
          outer: 4.6,
          painted: gilded(
            along([-34, 1, -18, 6, 0, 8, 18, 6, 34, 1], 9, (x, y) =>
              spot(ring(x, y, 1.9).slice(0, 24), "#8a3a3c"),
            ),
          ),
        },
        gem(0, 7, 6, "#5ad8d0"),
      ],
    },
    leftTaper: {
      on: "crown",
      at: [-33, -20],
      late: 0.6,
      light: FLAME,
      glass: taper,
    },
    rightTaper: {
      on: "crown",
      at: [33, -20],
      late: 0.6,
      light: FLAME,
      glass: taper,
    },
  },
  poses: {
    // She fills her cheeks with it, and looks at the ceiling.
    "windup trick": {
      pose: {
        skirt: { wide: 0.12, tall: -0.1 },
        trunk: { turn: -0.12, tall: -0.12, wide: 0.16 },
        head: { turn: -0.12, tall: 0.12, wide: 0.12, y: -2 },
        nearSleeve: { turn: 0.3, x: 8 },
        farSleeve: { turn: -0.3, x: -10 },
        flame: { tall: 0.9, wide: 0.5 },
        leftTaper: { tall: 0.7, wide: 0.3 },
        rightTaper: { tall: 0.7, wide: 0.3 },
      },
      steps: 40,
    },
    "strike trick": {
      pose: {
        skirt: { wide: -0.04, tall: 0.04 },
        trunk: { turn: -0.06, tall: 0.14, wide: -0.08 },
        head: { turn: -0.08, y: -6 },
        nearSleeve: { turn: 0.35, x: 8 },
        farSleeve: { turn: -0.35, x: -14 },
        flame: { tall: 0.3 },
      },
      steps: 6,
    },
    windup: {
      pose: {
        trunk: { turn: -0.17, tall: 0.1 },
        head: { turn: -0.2, y: -4 },
        nearSleeve: { turn: 0.6, x: 8 },
      },
    },
    strike: {
      pose: {
        trunk: { turn: 0.1, tall: -0.05 },
        head: { turn: 0.12, y: 0 },
        farSleeve: { turn: -0.35, x: -22 },
      },
    },
    rest: {
      pose: {
        leftTaper: { tall: -0.6, wide: -0.4 },
        rightTaper: { tall: -0.6, wide: -0.4 },
        crown: { turn: 0.05, y: 4 },
        skirt: { wide: 0.06, tall: -0.2 },
        trunk: { tall: -0.24, turn: 0.04 },
        head: { tall: -0.2, turn: 0.06, y: 6 },
      },
    },
  },
  fits: 0.94,
  glow: { color: "#6a4ad8", floor: "#ff9a4a" },
  splinters: [LILAC, PALE, FLAME, DEEP, PEARL],
})
