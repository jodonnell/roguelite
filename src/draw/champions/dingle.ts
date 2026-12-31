import { disc } from "../foes/pieces"
import { DARK_GOLD, dress, gem, GOLD, PEARL } from "./dress"

const HONEY = "#ffb84a"
const VIOLET = "#8a5ae8"

/** A small bell with its clapper, that hangs from 0, 0. */
const chime = (r: number, color: string) => [
  disc(0, r * 1.75, r * 0.32, r * 0.32, PEARL, { light: 1.4, outer: 2.4 }),
  {
    points: [
      -r * 0.4,
      0,
      r * 0.4,
      0,
      r * 0.7,
      r * 0.9,
      r,
      r * 1.5,
      -r,
      r * 1.5,
      -r * 0.7,
      r * 0.9,
    ],
    colors: [color, VIOLET],
    light: 1.15,
    outer: 4,
    cut: (x: number) => (x < 0 ? 0 : 1),
  },
]

/** A whole bell tower in one bell. Three small ones ring along in its crown. */
export const dingle = dress("dingle", {
  colors: {
    "#3fc8b8": HONEY,
    "#5ad8d0": "#ffd070",
    "#2fb0b0": DARK_GOLD,
    "#b8fff0": GOLD,
    "#8ff0e0": "#ffe07a",
    "#fff0c4": VIOLET,
    "#ff6a5a": VIOLET,
  },
  parts: {
    cap: {
      on: "bell",
      at: [0, 10],
      late: 0.08,
      glass: [
        {
          // The yoke that they hang from.
          points: [
            -46, -32, -34, -44, -8, -46, 0, -60, 8, -46, 34, -44, 46, -32, 34,
            -34, 8, -34, 8, 4, -8, 4, -8, -34, -34, -34,
          ],
          colors: [GOLD, "#ffe07a"],
          isSharp: true,
          light: 1.3,
          outer: 5,
          cut: (x) => Math.floor((x + 46) / 23),
        },
        gem(0, -44, 6, VIOLET),
      ],
    },
    chimeLeft: {
      on: "cap",
      at: [-31, -34],
      late: 0.5,
      hangs: true,
      glass: chime(17, "#b088ff"),
    },
    chimeRight: {
      on: "cap",
      at: [31, -34],
      late: 0.65,
      hangs: true,
      glass: chime(17, "#b088ff"),
    },
  },
  poses: {
    // It swells with what it is about to sing.
    "windup trick": {
      pose: { bell: { tall: 0.06, wide: 0, y: 0 }, cap: { y: -5 } },
      steps: 30,
    },
    "strike trick": {
      pose: {
        bell: { tall: -0.14, wide: 0.12, y: 8 },
        cap: { y: 4 },
        leftRing: { wide: 0.5, tall: 0.4, y: -12 },
        rightRing: { wide: 0.5, tall: 0.4, y: -12 },
      },
      steps: 4,
    },
  },
  fits: 0.84,
  splinters: [HONEY, "#fff0c4", VIOLET, GOLD, DARK_GOLD],
})
