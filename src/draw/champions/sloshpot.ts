import { ellipse } from "../glass/shapes"
import { coronet, dress, gilded, GOLD } from "./dress"

const GREEN = "#3fae80"
const COLLAR = "#8a3ab8"

/** A count of old glass, with a high collar, and a crown for a stopper. */
export const sloshpot = dress("sloshpot", {
  crown: "blob",
  colors: {
    "#2f8ec4": GREEN,
    "#b8f4f0": "#e8ffb0",
    "#1c2a7a": "#0c3a5a",
    "#2868b8": GOLD,
    "#2a5aa0": "#2a6a6a",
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
          colors: [COLLAR],
          isSharp: true,
          outer: 6,
          painted: { deep: "#2c0c5a", high: "#f0a0ff", round: 14 },
        },
      ],
    },
    // It has people who write for it.
    quill: { on: "pot" },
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
      at: [33, -61],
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
          light: 1.3,
          outer: 2.6,
          painted: gilded(),
        },
      ],
    },
  },
  poses: {
    idle: { pose: { blob: {} } },
    windup: {
      pose: { pot: { wide: 0.1, tall: -0.1 }, blob: { y: -5, turn: 0 } },
    },
    strike: {
      pose: { pot: { tall: 0.05 }, blob: { y: -6, turn: 0.3, x: -6 } },
    },
    rest: {
      pose: {
        blob: { turn: -0.3, y: 6, x: -6 },
        monocle: { y: 14, turn: 0.3 },
      },
    },
  },
  fits: 0.98,
  glow: { color: "#2a9a7a", floor: "#ffe08a" },
  splinters: [GREEN, "#8a4ff0", GOLD, COLLAR, "#fff0d0"],
})
