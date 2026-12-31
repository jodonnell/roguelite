import { line } from "../glass/brush"
import type { TrinketLook } from "./look"

const SILK = { deep: "#7a1c98", high: "#ffe0f8" }

/** A bookmark that is rolled up at one end, and split at the other. */
export const ribbon: TrinketLook = {
  glass: [
    {
      points: [-30, -13, -8, -9, 6, -14, 6, 8, -8, 12, -30, 9, -20, -2],
      colors: ["#e85ac8", "#ff8ae0"],
      isSharp: true,
      light: 1.35,
      outer: 5,
      painted: {
        ...SILK,
        round: 7,
        strokes: [
          line([-20, -9, -6, -5, 5, -9], 1.4, { paint: "light" }),
          line([-20, 5, -7, 8, 5, 4], 1.4, { paint: "light" }),
          line([-9, -7, -11, 1, -8, 10], 2.4, { paint: "shade" }),
        ],
      },
    },
    {
      points: [6, -18, 22, -18, 30, -4, 24, 12, 8, 14, -2, 0],
      colors: ["#ff9ae8", "#f070d4"],
      light: 1.45,
      outer: 5,
      painted: {
        ...SILK,
        round: 8,
        strokes: [line([3, 0, 9, -11, 20, -12, 24, -3, 19, 6, 9, 7], 1.8)],
      },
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
