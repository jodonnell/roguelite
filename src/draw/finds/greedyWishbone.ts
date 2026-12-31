import { strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { type FindLook, pane, starOf } from "./look"

/** It takes one wish, and wants another. */
export const greedyWishbone: FindLook = {
  colors: ["#ffe0a0", "#fffaf0", "#b08af0"],
  emblem: [
    pane(
      [
        0, -78, 20, -74, 30, -58, 24, -38, 36, -20, 52, 2, 62, 26, 68, 52, 78,
        78, 62, 90, 48, 76, 44, 54, 38, 32, 22, 10, 0, -6, -22, 10, -38, 32,
        -44, 54, -48, 76, -62, 90, -78, 78, -68, 52, -62, 26, -52, 2, -36, -20,
        -24, -38, -30, -58, -20, -74,
      ],
      ["#ffd9a0", "#ffc684", "#ffe6b8"],
      { light: 1.3, cut: strips(1.3, 34) },
    ),
    // Tied with a bow, and with a wish between its legs.
    pane([-2, -36, -34, -54, -38, -20], "#8a6ae0", { outer: 6 }),
    pane([2, -36, 34, -54, 38, -20], "#a486f0", { outer: 6 }),
    pane(ellipse(0, -37, 9, 9), "#6a4ad0", { outer: 5 }),
    pane(starOf(0, 50, 30, 13, 5), "#5ad8c8", {
      isSharp: true,
      light: 1.5,
      outer: 6,
    }),
  ],
}
