import { dress, gem, GOLD, PEARL } from "./dress"

const TEAL = "#4fb8a8"
const DEEP = "#2a6a80"
const FACE = "#dcf4ec"

const TINES = 5

/** She has the keys to all the shelves, and a comb as high as a door. */
export const overdue = dress("overdue", {
  colors: {
    "#a890f0": TEAL,
    "#8f78e0": "#44a498",
    "#9a80e8": "#40a090",
    "#6a52c0": DEEP,
    "#5a42a8": "#235870",
    "#dccfff": FACE,
    "#c8b8ff": "#bce4d8",
    "#b8a0ff": "#74ccb8",
  },
  parts: {
    comb: {
      on: "head",
      at: [2, -58],
      isBehind: true,
      late: 0.12,
      glass: Array.from({ length: TINES }, (_, i) => {
        const way = -Math.PI / 2 + (i - (TINES - 1) / 2) * 0.42
        const at = (far: number, aside: number) => [
          Math.cos(way) * far - Math.sin(way) * aside,
          Math.sin(way) * far + Math.cos(way) * aside,
        ]
        return [
          {
            points: [
              ...at(0, 5),
              ...at(26, 11),
              ...at(42, 0),
              ...at(26, -11),
              ...at(0, -5),
            ],
            colors: [i % 2 ? "#ffe07a" : GOLD],
            light: 1.3,
            outer: 4,
          },
          gem(
            ...(at(29, 0) as [number, number]),
            4.5,
            i % 2 ? PEARL : "#c86aff",
          ),
        ]
      }).flat(),
    },
    keys: {
      on: "gown",
      at: [-22, 0],
      late: 0.6,
      hangs: true,
      glass: [-7, 6].map((x, i) => ({
        points: [
          x - 6,
          2,
          x - 2.5,
          8,
          x - 2.5,
          30 - i * 6,
          x + 9,
          30 - i * 6,
          x + 9,
          23 - i * 6,
          x + 2.5,
          23 - i * 6,
          x + 2.5,
          8,
          x + 6,
          2,
          x,
          -6,
        ],
        colors: [i ? "#ffe07a" : GOLD],
        isSharp: true,
        light: 1.25,
        outer: 3,
      })),
    },
  },
  poses: {
    // A finger to her lips.
    "windup trick": {
      pose: {
        all: { x: 0, turn: 0 },
        gown: { tall: 0.06, wide: -0.04 },
        head: { turn: 0.02 },
        arm: { turn: -1.15, wide: -0.3, x: 8 },
        bill: { wide: -0.6, tall: -0.4 },
      },
      steps: 10,
    },
  },
  fits: 0.9,
  splinters: [TEAL, FACE, DEEP, GOLD, "#fff0c4"],
})
