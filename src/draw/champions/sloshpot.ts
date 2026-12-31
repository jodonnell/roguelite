import { ellipse } from "../glass/shapes"
import { coronet, DARK_GOLD, dress, GOLD } from "./dress"

const GREEN = "#3fae80"
const COLLAR = "#8a3ab8"

/** A count of old glass, with a high collar, and a crown for a stopper. */
export const sloshpot = dress("sloshpot", {
  colors: {
    "#4a9fd8": GREEN,
    "#58b0e0": "#58c898",
    "#2f5fa8": DARK_GOLD,
    "#3a72c0": GOLD,
    "#38408a": "#2a4a4a",
  },
  parts: {
    collar: {
      on: "pot",
      isBehind: true,
      late: 0.1,
      glass: [
        {
          points: [
            -30, -24, -58, -50, -66, -96, -46, -84, -30, -70, 30, -70, 46, -84,
            66, -96, 58, -50, 30, -24,
          ],
          colors: [COLLAR, "#6a2a98"],
          isSharp: true,
          outer: 6,
          cut: (x) => Math.floor((x + 66) / 22),
        },
      ],
    },
    // A stopper keeps all of that ink in.
    blob: {
      on: "pot",
      at: [0, -90],
      late: 0.15,
      hops: 0.3,
      glass: coronet(50, 40, 5, "#c86aff"),
    },
    monocle: {
      on: "pot",
      at: [32, -66],
      glass: [
        {
          points: [
            ...ellipse(0, 0, 19, 19, 20),
            19,
            0,
            ...ellipse(0, 0, 14, -14, 20),
            14,
            0,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.4,
          outer: 2.6,
        },
      ],
    },
  },
  poses: {
    idle: { pose: { blob: {} } },
    windup: {
      pose: { pot: { wide: 0.1, tall: -0.1 }, blob: { y: -5, turn: 0 } },
    },
    strike: { pose: { blob: { y: -6, turn: 0.3, x: -6 } } },
    rest: {
      pose: {
        blob: { turn: -0.3, y: 6, x: -6 },
        monocle: { y: 14, turn: 0.3 },
      },
    },
  },
  fits: 0.84,
  splinters: [GREEN, "#8a4ff0", GOLD, COLLAR, "#fff0d0"],
})
