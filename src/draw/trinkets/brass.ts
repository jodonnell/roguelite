import type { TrinketLook } from "./look"
import { line } from "../glass/brush"
import { oval } from "../things/shapes"

/** A bent plate with rivets, that was on somebody's brow. */
export const brass: TrinketLook = {
  glass: [
    {
      points: [
        -30, -13, -14, -20, 14, -20, 30, -13, 26, 4, 30, 18, 12, 11, -12, 11,
        -30, 18, -26, 4,
      ],
      colors: ["#e8a834"],
      isSharp: true,
      light: 1.3,
      outer: 5,
      painted: {
        deep: "#8a3040",
        high: "#fff6b8",
        round: 13,
        strokes: [
          // It has had a knock.
          line([-3, -24, 2, -10, -3, -2, 1, 5], 2.8),
        ],
      },
    },
    ...[-18, 18].map((x) => ({
      points: oval(x, -3, 5),
      colors: ["#ffe9a8"],
      light: 1.3,
      outer: 2.6,
      painted: { deep: "#b8622c", high: "#fffff0", round: 5 },
    })),
  ],
  colors: ["#ffcf4a", "#fff2b8", "#e8a22e"],
  spin: 0.42,
}
