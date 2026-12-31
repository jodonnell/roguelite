import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane, starOf } from "./look"

/** Good comet. */
export const cometOnALeash: FindLook = {
  colors: ["#8ae8ff", "#ffffff", "#ffd86a"],
  emblem: [
    pane(
      [10, 0, -30, -20, -84, -54, -58, -18, -90, -6, -56, 14, -76, 50, -28, 28],
      ["#5ab8f0", "#7cd0ff", "#4aa0e0"],
      { light: 1.15, cut: strips(1.9, 22) },
    ),
    pane(starOf(30, 6, 52, 34, 7), ["#d8f8ff", "#a8ecff", "#c4f2ff"], {
      isSharp: true,
      light: 1.4,
      cut: fan(30, 6, 7),
    }),
    pane(ellipse(18, 0, 7, 9), DARK, { light: 0.4, outer: 2 }),
    pane(ellipse(42, 0, 7, 9), DARK, { light: 0.4, outer: 2 }),
    pane([18, 18, 44, 18, 38, 32, 24, 32], "#ff9ad0", { light: 1.2, outer: 4 }),
    pane(limb([-8, 32, 16, 50, 48, 50], [7, 7, 6]), "#ffb83a", { outer: 6 }),
    pane(limb([12, 52, -4, 72, -30, 70, -50, 86], [4, 4, 4, 5]), "#c8843a", {
      outer: 5,
    }),
  ],
}
