import { ballTop, sloshpot as pot } from "../foes/sloshpot"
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
            -30, -30, -62, -58, -72, -112, -48, -98, -32, -84, 32, -84, 48, -98,
            72, -112, 62, -58, 30, -30,
          ],
          colors: [COLLAR],
          isSharp: true,
          outer: 6,
          painted: { deep: "#2c0c5a", high: "#f0a0ff", round: 14 },
        },
      ],
    },
    // A stopper keeps all of that in.
    blob: {
      on: "pot",
      at: [0, -104],
      late: 0.15,
      hops: 0.3,
      glass: coronet(50, 40, 5, "#c86aff"),
    },
    monocle: {
      on: "pot",
      at: [34, -66],
      glass: [
        {
          points: [
            ...ellipse(0, 0, 22, 22, 20),
            22,
            0,
            ...ellipse(0, 0, 17, -17, 20),
            17,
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
    windup: { pose: { blob: {} } },
    strike: { pose: { blob: { turn: 0.3, x: 4 } } },
    rest: {
      pose: {
        blob: { turn: -0.3, y: 4, x: -6 },
        monocle: { y: 14, turn: 0.3 },
      },
    },
  },
  // The stopper is lifted by all that wants out.
  stirs(moment) {
    const { foe } = moment
    const plain = pot.stirs?.(moment) ?? {}
    if (foe.mood !== "windup") return plain
    const up = foe.attack ? 8 : ballTop(foe)
    return { ...plain, blob: { y: -up, turn: Math.sin(up * 0.3) * 0.12 } }
  },
  fits: 0.95,
  glow: { color: "#2a9a7a", floor: "#ffe08a" },
  splinters: [GREEN, "#8a4ff0", GOLD, COLLAR, "#fff0d0"],
})
