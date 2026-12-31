import { NO_LEAD } from "../foes/pieces"
import { DARK_GOLD, dress, gem, GOLD, PEARL } from "./dress"

const PLUM = "#d060c0"
const DEEP = "#8a3aa0"
const FLAME = "#ffa92e"

const taper = {
  points: [-6, 0, -7, -13, 0, -34, 7, -13, 6, 0, 0, 3],
  colors: [FLAME],
  light: 1.7,
  outer: NO_LEAD,
}
const pinched = [
  taper,
  {
    ...taper,
    points: [-3, -1, -3, -9, 0, -20, 3, -9, 3, -1],
    colors: ["#fff6c0"],
  },
]

/** Somebody's aunt, in pearls, with a branched candlestick for a crown. */
export const puddlewick = dress("puddlewick", {
  colors: {
    "#f0708f": PLUM,
    "#e85f86": "#b84cb0",
    "#f5809c": "#e480d0",
    "#c84478": DEEP,
    "#ffc0d0": "#ffd0f4",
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
          colors: [GOLD, DARK_GOLD, "#ffe07a"],
          isSharp: true,
          light: 1.3,
          outer: 4.6,
          cut: (x) => Math.floor((x + 38) / 18),
        },
        gem(0, 7, 6, "#5ad8d0"),
      ],
    },
    leftTaper: {
      on: "crown",
      at: [-33, -20],
      late: 0.6,
      light: FLAME,
      glass: pinched,
    },
    rightTaper: {
      on: "crown",
      at: [33, -20],
      late: 0.6,
      light: FLAME,
      glass: pinched,
    },
  },
  poses: {
    // She fills her cheeks with it, and looks at the ceiling.
    "windup trick": {
      pose: {
        skirt: { wide: 0.12, tall: -0.1 },
        trunk: { turn: -0.12, tall: -0.12, wide: 0.16 },
        head: { turn: -0.12, tall: 0.12, wide: 0.12, y: -2 },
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
        flame: { tall: 0.3 },
      },
      steps: 6,
    },
    windup: {
      pose: { trunk: { turn: -0.17, tall: 0.1 }, head: { turn: -0.2, y: -4 } },
    },
    strike: {
      pose: {
        trunk: { turn: 0.1, tall: -0.05 },
        head: { turn: 0.12, y: 0 },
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
  splinters: [PLUM, "#ffd0f4", FLAME, DEEP, PEARL],
})
