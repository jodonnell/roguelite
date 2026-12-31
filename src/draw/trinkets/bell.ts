import type { TrinketLook } from "./look"
import { line } from "../glass/brush"
import { oval } from "../things/shapes"

/** A small bell with a clapper that is far too big for it. */
export const bell: TrinketLook = {
  glass: [
    {
      points: oval(0, 17, 11),
      colors: ["#ffc040"],
      light: 1.4,
      outer: 4,
      painted: { deep: "#a83c28", high: "#fff8b8", round: 9 },
    },
    {
      points: [
        -24, 8, -17, -4, -13, -22, 0, -29, 13, -22, 17, -4, 24, 8, 0, 11,
      ],
      colors: ["#38c0bc"],
      light: 1.25,
      outer: 5,
      painted: {
        deep: "#1c4a9c",
        high: "#e0fff0",
        round: 14,
        strokes: [line([-20, -1, 0, 3, 20, -1], 2.6)],
      },
    },
  ],
  colors: ["#5ad8d0", "#aef8ea", "#ffe08a"],
  spin: 0.3,
}
