import type { TrinketLook } from "./look"

/** A bookmark that is rolled up at one end, and split at the other. */
export const ribbon: TrinketLook = {
  glass: [
    {
      points: [-30, -13, -8, -9, 6, -14, 6, 8, -8, 12, -30, 9, -20, -2],
      colors: ["#e85ac8", "#ff8ae0"],
      isSharp: true,
      light: 1.35,
      outer: 5,
      cut: (x) => (x < -10 ? 0 : 1),
    },
    {
      points: [6, -18, 22, -18, 30, -4, 24, 12, 8, 14, -2, 0],
      colors: ["#ff9ae8", "#f070d4"],
      light: 1.45,
      outer: 5,
      cut: (_, y) => (y < -3 ? 0 : 1),
    },
    {
      points: [10, -7, 18, -6, 17, 3, 9, 3],
      colors: ["#7a2a72"],
      light: 0.8,
      outer: 2.5,
    },
  ],
  colors: ["#ff8ae0", "#ffc8f2", "#d84ab8"],
}
