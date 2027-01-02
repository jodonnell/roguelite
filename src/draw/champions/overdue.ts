import { dress, gem, GOLD, PEARL } from "./dress"

const SEA = "#2cb090"
const FACE = "#c4ecdc"
const HAIR = "#c06030"

const bright = { deep: "#a0502c", high: "#fff8b8" }

const TINES = 3

/** She has the keys to all the shelves, and a comb as high as a door. */
export const overdue = dress("overdue", {
  crown: "comb",
  colors: {
    "#4c2eae": SEA,
    "#5f4cc8": "#48bea4",
    "#7a74de": "#70d0c4",
    "#1c0f62": "#1c4a90",
    "#c09aff": "#d0ffd0",
    "#8c2c8c": HAIR,
    "#3c1268": "#5a1a50",
    "#ff9ad0": "#ffc870",
    "#c4b2f4": FACE,
    "#5a3ab4": "#4a8ab8",
    "#fff4e8": "#fffff0",
  },
  parts: {
    comb: {
      on: "head",
      at: [4, -55],
      isBehind: true,
      late: 0.12,
      glass: Array.from({ length: TINES }, (_, i) => {
        const way = -Math.PI / 2 + (i - (TINES - 1) / 2) * 0.66
        const at = (far: number, aside: number) => [
          Math.cos(way) * far - Math.sin(way) * aside,
          Math.sin(way) * far + Math.cos(way) * aside,
        ]
        return [
          {
            points: [
              ...at(0, 5),
              ...at(27, 12),
              ...at(42, 0),
              ...at(27, -12),
              ...at(0, -5),
            ],
            colors: [i % 2 ? "#ffd050" : GOLD],
            light: 1.45,
            outer: 4,
            painted: bright,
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
        colors: [i ? "#ffd050" : GOLD],
        isSharp: true,
        light: 1.4,
        outer: 3,
        painted: bright,
      })),
    },
  },
  poses: {
    // She is longer than she is drawn, and so she reaches further.
    strike: { pose: { all: { x: 18, y: 18 } } },
    // A finger to her lips.
    "windup trick": {
      pose: {
        all: { x: -12 },
        arm: { turn: 0.2, wide: -0.3 },
        hand: { turn: -1.5 },
      },
      steps: 10,
    },
  },
  fits: 0.84,
  glow: { color: "#2a8a80", floor: "#8af0c0" },
  splinters: [SEA, FACE, HAIR, GOLD, "#fff0c4"],
})
