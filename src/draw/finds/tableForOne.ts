import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** The bill hangs where you will see it. */
export const tableForOne: FindLook = {
  colors: ["#ffb8d8", "#fff6e4", "#8ad87a"],
  pops: 40,
  emblem: [
    pane(limb([0, 20, 0, 80], [10, 10]), "#a8683a"),
    pane([-34, 88, -26, 74, 26, 74, 34, 88], "#c07a44"),
    pane(
      [
        -80, -4, 80, -4, 72, 38, 48, 22, 26, 44, 0, 24, -26, 44, -48, 22, -72,
        38,
      ],
      ["#6cc8a0", "#f4fbf0"],
      { isSharp: true, cut: strips(0, 23), light: 1.35 },
    ),
    pane(ellipse(0, -6, 80, 15), ["#f4fbf0", "#dff0dc"], {
      cut: strips(0, 54),
      light: 1.35,
    }),
    pane([-34, -14, -36, -42, 36, -42, 34, -14], ["#ffb04a", "#ffa036"], {
      cut: strips(0, 22),
    }),
    pane(
      [
        -42, -40, -30, -62, 0, -68, 30, -62, 42, -40, 30, -28, 18, -40, 4, -26,
        -12, -40, -26, -28,
      ],
      ["#fff3e4", "#ffe4ee"],
      { light: 1.3, cut: strips(0, 44) },
    ),
    pane(ellipse(0, -76, 9, 9), "#d878e0", { light: 1.4 }),
    pane([38, 8, 74, 8, 74, 58, 66, 52, 56, 60, 46, 52, 38, 58], "#fffbe8", {
      isSharp: true,
      light: 1.3,
    }),
    pane([46, 20, 66, 20, 66, 25, 46, 25], DARK, {
      light: 0.4,
      isSharp: true,
      outer: 0,
    }),
    pane([46, 34, 60, 34, 60, 39, 46, 39], DARK, {
      light: 0.4,
      isSharp: true,
      outer: 0,
    }),
  ],
}
