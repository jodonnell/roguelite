import type { TrinketLook } from "./look"
import { disc } from "../foes/pieces"

/** A small bell with a clapper that is far too big for it. */
export const bell: TrinketLook = {
  glass: [
    {
      points: [-24, 8, -17, -4, -13, -22, 0, -29, 13, -22, 17, -4, 24, 8],
      colors: ["#3fd8d0", "#8ff0e4"],
      light: 1.35,
      outer: 5,
      cut: (x) => (x < 2 ? 0 : 1),
    },
    disc(0, 17, 11, 11, "#ffe07a", { light: 1.6, outer: 4 }),
  ],
  colors: ["#5ad8d0", "#aef8ea", "#ffe08a"],
  spin: 0.3,
}
