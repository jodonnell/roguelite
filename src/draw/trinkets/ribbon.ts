import { line } from "../glass/brush"
import type { TrinketLook } from "./look"

const SILK = { deep: "#5a1c8c", high: "#ffe0f8" }

/** A bookmark that is rolled up at one end, and split at the other. */
export const ribbon: TrinketLook = {
  glass: [
    {
      points: [-30, -13, -8, -9, 6, -14, 6, 8, -8, 12, -30, 9, -20, -2],
      colors: ["#d854bc"],
      isSharp: true,
      light: 1.25,
      outer: 5,
      painted: {
        ...SILK,
        strokes: [line([-24, -6, -8, -3, 8, -7], 2.6, { paint: "#ffe08a" })],
      },
    },
    {
      points: [6, -18, 22, -18, 30, -4, 24, 12, 8, 14, -2, 0],
      colors: ["#e868cc"],
      light: 1.3,
      outer: 5,
      painted: {
        ...SILK,
        round: 13,
        // How it is rolled up.
        strokes: [
          line(
            [14, 0, 10, -4, 15, -9, 22, -4, 19, 6, 9, 7, 3, -2, 8, -13],
            3.2,
            { width: [3.2] },
          ),
        ],
      },
    },
  ],
  colors: ["#ff8ae0", "#ffc8f2", "#d84ab8"],
}
