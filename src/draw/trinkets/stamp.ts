import type { TrinketLook } from "./look"
import { oval } from "../things/shapes"

const WOOD = { deep: "#48183c", high: "#ffc88a", round: 7 }

/** A stamp for books that are overdue, with green ink on it. */
export const stamp: TrinketLook = {
  glass: [
    {
      points: [-7, -10, 7, -10, 9, 8, -9, 8],
      colors: ["#a86234"],
      isSharp: true,
      outer: 4,
      painted: WOOD,
    },
    {
      points: oval(0, -19, 13, 11),
      colors: ["#c87c40"],
      light: 1.15,
      outer: 4.5,
      painted: { ...WOOD, round: 11 },
    },
    {
      points: [-26, 5, 26, 5, 28, 15, -28, 15],
      colors: ["#b86e38"],
      isSharp: true,
      outer: 4.5,
      painted: WOOD,
    },
    {
      points: [-25, 15, 25, 15, 23, 26, -23, 26],
      colors: ["#5ae070"],
      isSharp: true,
      light: 1.5,
      outer: 4,
      painted: { deep: "#1c8a7a", high: "#f0ffb0", round: 6 },
    },
  ],
  colors: ["#6af07a", "#c8ffb8", "#3ac05a"],
  spin: 0.36,
}
