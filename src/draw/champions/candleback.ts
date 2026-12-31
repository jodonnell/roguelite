import { disc, NO_LEAD } from "../foes/pieces"
import { dress, GOLD, PEARL } from "./dress"

const COCOA = "#b8683a"
const MINT = "#8ff0c8"
const ROSE = "#ff9ac0"

const TOP = [2, -132] as const

/** All its birthdays at once: a cake of two tiers, and a crown of paper. */
export const candleback = dress("candleback", {
  colors: {
    "#c22a48": COCOA,
    "#ffedb8": "#fff4f0",
    "#ffbe3a": ROSE,
    "#4a1038": "#8a3a5a",
    "#6a3f9a": "#3f9a8a",
    "#8a3a72": "#6a3f2a",
  },
  parts: {
    tier: {
      on: "shell",
      at: TOP,
      glass: [
        {
          points: [-34, 4, -36, -26, 36, -26, 34, 4],
          colors: [COCOA, "#9a5230"],
          isSharp: true,
          outer: 6,
          cut: (x) => Math.floor((x + 36) / 24),
        },
        {
          points: [
            -40, -24, -30, -36, 30, -36, 40, -24, 36, -12, 28, -20, 18, -8, 8,
            -20, -4, -6, -14, -20, -26, -10, -34, -20,
          ],
          colors: ["#fff4f0"],
          light: 1.1,
          outer: 5,
        },
        ...[-22, 0, 22].map((x) =>
          disc(x, -37, 6.5, 6.5, x ? ROSE : MINT, { light: 1.3, outer: 3 }),
        ),
      ],
    },
    // The one candle that is never blown out is only lit when it winds up.
    crown: {
      on: "head",
      at: [18, -34],
      late: 0.15,
      hops: 0.4,
      glass: [
        {
          points: [-25, 4, -32, -26, -16, -12, -4, -36, 8, -13, 24, -30, 22, 2],
          colors: [GOLD, MINT, "#ffe07a", ROSE],
          isSharp: true,
          light: 1.3,
          outer: 5,
          cut: (x) => Math.floor((x + 32) / 14),
        },
        disc(-32, -27, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
        disc(-4, -37, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
        disc(24, -31, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
      ],
    },
    puff: {
      on: "head",
      at: [78, 10],
      light: "#fff0c4",
      looks: {
        idle: [],
        "strike trick": [
          {
            points: [0, -5, 40, -24, 58, -8, 50, 4, 60, 20, 36, 22, 0, 6],
            colors: ["#fff8e4"],
            light: 1.6,
            outer: NO_LEAD,
          },
        ],
      },
    },
  },
  poses: {
    // It draws a very deep breath.
    "windup trick": {
      pose: {
        all: { x: -4, turn: -0.05 },
        shell: { wide: 0.05, tall: 0.1 },
        head: { x: -14, y: -10, turn: -0.35, wide: 0.12, tall: 0.12 },
        ...Object.fromEntries(
          [0, 1, 2, 3, 4].map((i) => [`flame${i}`, { tall: 1.3, wide: 0.5 }]),
        ),
      },
      steps: 40,
    },
    "strike trick": {
      pose: {
        all: { x: 4 },
        shell: { wide: 0, tall: -0.06 },
        head: { x: -4, y: 2, turn: 0.05, wide: 0.06 },
        ...Object.fromEntries(
          [0, 1, 2, 3, 4].map((i) => [`flame${i}`, { tall: -0.8, wide: -0.5 }]),
        ),
      },
      steps: 8,
    },
    "rest trick": {
      pose: Object.fromEntries(
        [0, 1, 2, 3, 4].map((i) => [`flame${i}`, { tall: -1, wide: -1 }]),
      ),
      steps: 6,
    },
    rest: { pose: { crown: { turn: 0.3, y: 4 } } },
  },
  fits: 0.92,
  splinters: [COCOA, "#fff4f0", ROSE, MINT, GOLD],
})
