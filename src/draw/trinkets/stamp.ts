import { line } from "../glass/brush"
import type { TrinketLook } from "./look"
import { disc } from "../foes/pieces"

const WOOD = { deep: "#5a2418", high: "#ffc88a" }

/** A stamp for books that are overdue, with green ink on it. */
export const stamp: TrinketLook = {
  glass: [
    {
      points: [-7, -10, 7, -10, 9, 8, -9, 8],
      colors: ["#a8642e"],
      isSharp: true,
      outer: 4,
      painted: WOOD,
    },
    disc(0, -19, 13, 11, "#d88a44", {
      light: 1.2,
      outer: 4.5,
      painted: {
        ...WOOD,
        strokes: [line([-10, -17, 0, -14, 10, -17], 1.4)],
      },
    }),
    {
      points: [-26, 6, 26, 6, 28, 15, -28, 15],
      colors: ["#c87a3a"],
      isSharp: true,
      outer: 4.5,
      painted: { ...WOOD, grain: 0 },
    },
    {
      points: [-25, 15, 25, 15, 23, 26, -23, 26],
      colors: ["#6af07a", "#a4ffa0"],
      isSharp: true,
      light: 1.7,
      outer: 4,
      painted: {
        deep: "#1c8a5a",
        high: "#e8ffd0",
        round: 5,
        strokes: [-17, -9, 0, 9, 17].map((x) =>
          line([x, 18, x, 24], 1.8, { width: [1.8] }),
        ),
      },
    },
  ],
  colors: ["#6af07a", "#c8ffb8", "#3ac05a"],
  spin: 0.36,
}
