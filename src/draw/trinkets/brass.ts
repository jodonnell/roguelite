import { line } from "../glass/brush"
import type { TrinketLook } from "./look"
import { disc } from "../foes/pieces"

/** A bent plate with rivets, that was on somebody's brow. */
export const brass: TrinketLook = {
  glass: [
    {
      points: [
        -30, -13, -14, -20, 14, -20, 30, -13, 26, 4, 30, 18, 12, 11, -12, 11,
        -30, 18, -26, 4,
      ],
      colors: ["#ffcf4a", "#ffe07a", "#f0b030"],
      isSharp: true,
      light: 1.4,
      outer: 5,
      cut: (x) => (x < -9 ? 0 : x < 10 ? 1 : 2),
      painted: {
        deep: "#a4541c",
        high: "#fff4b8",
        round: 9,
        strokes: [
          line([-25, 9, -10, 5, 10, 5, 25, 9], 1.6, { width: [1.6] }),
          line([-5, -17, -1, -10, -4, -5], 1.6),
        ],
      },
    },
    disc(-18, -3, 5, 5, "#fff6d0", { light: 1.6, outer: 2.6 }),
    disc(18, -3, 5, 5, "#fff6d0", { light: 1.6, outer: 2.6 }),
  ],
  colors: ["#ffcf4a", "#fff2b8", "#e8a22e"],
  spin: 0.42,
}
