import { line } from "../glass/brush"
import type { TrinketLook } from "./look"
import { disc } from "../foes/pieces"

/** A small bell with a clapper that is far too big for it. */
export const bell: TrinketLook = {
  glass: [
    {
      points: [-24, 8, -17, -4, -13, -22, 0, -29, 13, -22, 17, -4, 24, 8],
      colors: ["#3fc8c4"],
      light: 1.35,
      outer: 5,
      painted: {
        deep: "#14508c",
        high: "#d8fff0",
        round: 13,
        strokes: [
          line([-18, 1, 0, 5, 18, 1], 2, { width: [2] }),
          line([-20, 5, 0, 9, 20, 5], 1.4, { width: [1.4] }),
        ],
      },
    },
    disc(0, 17, 11, 11, "#ffe07a", {
      light: 1.6,
      outer: 4,
      painted: { deep: "#b8641e", high: "#fffbe0" },
    }),
  ],
  colors: ["#5ad8d0", "#aef8ea", "#ffe08a"],
  spin: 0.3,
}
