import { strips } from "@/src/draw/glass/cuts"
import { type FindLook, pane, starOf } from "./look"

/** One wish at each end. */
export const greedyWishbone: FindLook = {
  colors: ["#ffe0a0", "#fffaf0", "#b08af0"],
  emblem: [
    pane(
      [
        0, -62, 18, -50, 16, -26, 34, 6, 58, 40, 62, 62, 44, 72, 30, 56, 14, 26,
        0, 0, -14, 26, -30, 56, -44, 72, -62, 62, -58, 40, -34, 6, -16, -26,
        -18, -50,
      ],
      ["#fff4dc", "#ffe8c0", "#fffaf0"],
      { light: 1.2, cut: strips(1.3, 32) },
    ),
    pane([-24, -34, 24, -34, 20, -14, -20, -14], ["#8a6ae0", "#a486f0"], {
      cut: strips(0, 18),
      outer: 6,
    }),
    pane(starOf(0, -72, 20, 9, 5), "#ffd45a", {
      isSharp: true,
      light: 1.4,
      outer: 5,
    }),
    pane(starOf(-56, 66, 24, 11, 5), "#ffd45a", {
      isSharp: true,
      light: 1.5,
      outer: 6,
    }),
    pane(starOf(56, 66, 24, 11, 5), "#7ae0d0", {
      isSharp: true,
      light: 1.5,
      outer: 6,
    }),
  ],
}
