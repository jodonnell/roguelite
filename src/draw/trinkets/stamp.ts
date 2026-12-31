import type { TrinketLook } from "./look"
import { disc } from "../foes/pieces"

/** A stamp for books that are overdue, with green ink on it. */
export const stamp: TrinketLook = {
  glass: [
    {
      points: [-7, -10, 7, -10, 9, 8, -9, 8],
      colors: ["#a8642e"],
      isSharp: true,
      outer: 4,
    },
    disc(0, -19, 13, 11, "#d88a44", { light: 1.2, outer: 4.5 }),
    {
      points: [-26, 6, 26, 6, 28, 15, -28, 15],
      colors: ["#c87a3a"],
      isSharp: true,
      outer: 4.5,
    },
    {
      points: [-25, 15, 25, 15, 23, 26, -23, 26],
      colors: ["#6af07a", "#a4ffa0"],
      isSharp: true,
      light: 1.7,
      outer: 4,
      cut: (x) => (x < 0 ? 0 : 1),
    },
  ],
  colors: ["#6af07a", "#c8ffb8", "#3ac05a"],
  spin: 0.36,
}
