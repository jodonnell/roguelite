import { DARK_GOLD, dress, gem, GOLD } from "./dress"

const LILAC = "#d0a8ff"
const VIOLET = "#7a4ad0"

/** The first page of all, with a painted letter, and a hat folded from another. */
export const leaflet = dress("leaflet", {
  colors: {
    "#ffe08a": "#fff2d0",
    "#ffbe5a": LILAC,
    "#e8783a": VIOLET,
    "#8a4a30": "#4a2a8a",
  },
  parts: {
    letter: {
      on: "left",
      at: [-28, -24],
      glass: [
        {
          points: [-17, -18, 16, -19, 17, 17, -16, 18],
          colors: [VIOLET, "#5a34b0"],
          isSharp: true,
          light: 1.05,
          outer: 3.4,
          cut: (x, y) => (x + y < 0 ? 0 : 1),
        },
        {
          points: [
            -7, -8, 3, -14, 6, -14, 6, 7, 11, 7, 11, 13, -8, 13, -8, 7, -2, 7,
            -2, -5,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.5,
          outer: 2,
        },
      ],
    },
    hat: {
      on: "page",
      at: [16, -56],
      late: 0.2,
      hops: 0.35,
      // Folded like a boat: a peak, with a brim turned up around it.
      glass: [
        {
          points: [-30, 2, -20, -20, 2, -46, 24, -20, 34, 2],
          colors: [GOLD, "#ffe890", DARK_GOLD],
          isSharp: true,
          light: 1.35,
          outer: 5,
          cut: (x) => (x < 2 ? 0 : 1),
        },
        {
          points: [-46, -22, -12, -8, 2, -14, 16, -8, 50, -22, 32, 7, -28, 7],
          colors: ["#ffe07a", GOLD, DARK_GOLD],
          isSharp: true,
          light: 1.25,
          outer: 5,
          cut: (x) => (x < 2 ? 0 : 1),
        },
        gem(2, -22, 6, VIOLET),
      ],
    },
  },
  poses: {
    windup: { pose: { hat: { y: 6, x: -8 } } },
    // It opens up as wide as it can, to be read, and copied.
    "windup trick": {
      pose: {
        page: { y: -4, tall: 0.12, wide: 0.05 },
        left: { turn: -0.1, wide: -0.08 },
        right: { turn: 0.1, wide: -0.06 },
        eyes: { x: 0, y: -2 },
        mouth: { x: 0, y: 0 },
        hat: { y: -7, x: 0 },
      },
      steps: 26,
    },
    rest: { pose: { hat: { y: 12, turn: 0.3 } } },
  },
  fits: 0.81,
  splinters: ["#fff2d0", LILAC, GOLD, VIOLET],
})
