import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** Do not pat it. */
export const purseWithTeeth: FindLook = {
  colors: ["#ffd24a", "#fff6c8", "#5ac88a"],
  isBlow: true,
  emblem: [
    pane(
      [-58, 6, 58, 6, 74, 44, 48, 82, -48, 82, -74, 44],
      ["#3fb08a", "#50c49c", "#349a78"],
      { cut: fan(0, 0, 14) },
    ),
    pane(
      [-58, -6, -66, -30, -40, -64, 0, -76, 40, -64, 66, -30, 58, -6],
      ["#3fb08a", "#50c49c", "#349a78"],
      { cut: fan(0, 20, 14) },
    ),
    pane([-56, -8, 56, -8, 56, 12, -56, 12], "#3a1a40", {
      light: 0.5,
      isSharp: true,
    }),
    pane(
      [
        -54, -8, -44, 6, -34, -8, -24, 6, -14, -8, -4, 6, 6, -8, 16, 6, 26, -8,
        36, 6, 46, -8, 54, 4, 56, -14, -56, -14,
      ],
      "#fffbe8",
      { isSharp: true, light: 1.4, outer: 4 },
    ),
    pane(limb([-62, -10, 0, -18, 62, -10], [6, 7, 6]), ["#ffc23e", "#ffd45a"], {
      cut: strips(0, 30),
      outer: 6,
    }),
    pane(limb([-62, 14, 0, 20, 62, 14], [6, 7, 6]), ["#ffc23e", "#ffd45a"], {
      cut: strips(0, 30),
      outer: 6,
    }),
    pane(ellipse(-24, -44, 11, 12), "#fff8e0", { light: 1.5, outer: 6 }),
    pane(ellipse(24, -44, 11, 12), "#fff8e0", { light: 1.5, outer: 6 }),
    pane(ellipse(-20, -41, 4.5, 6), DARK, { light: 0.4, outer: 1 }),
    pane(ellipse(20, -41, 4.5, 6), DARK, { light: 0.4, outer: 1 }),
    pane(ellipse(-9, -82, 8, 8), "#ffd45a", { outer: 6 }),
    pane(ellipse(9, -82, 8, 8), "#ffd45a", { outer: 6 }),
  ],
}
