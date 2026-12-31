import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** The tail is not included. */
export const dragonsLeftovers: FindLook = {
  colors: ["#c8f05a", "#fbffd8", "#5ac86a"],
  emblem: [
    pane(
      limb([34, 30, 72, 16, 78, -20, 62, -44], [17, 13, 9, 4]),
      ["#4ab868", "#5ccc78"],
      { cut: strips(1.2, 18) },
    ),
    pane([62, -44, 46, -56, 66, -72, 82, -54], "#ffc23e", { isSharp: true }),
    pane(
      [-62, 6, 58, 6, 68, 44, 44, 80, -46, 80, -72, 44],
      ["#fff4e0", "#8ac8e8", "#f4e8d0"],
      { cut: strips(0.72, 24), light: 1.15 },
    ),
    pane([-8, 12, -56, -8, -64, -30, -32, -26, 0, 2], ["#fff4e0"], {
      light: 1.25,
    }),
    pane([-4, 12, 40, -4, 42, -22, 20, -18, -8, 2], ["#8ac8e8"], {
      light: 1.1,
    }),
    pane(ellipse(-4, 8, 14, 12), "#fff4e0", { light: 1.35 }),
    pane(
      [
        -24, -20, -34, -48, -18, -62, -14, -88, 2, -66, 16, -72, 18, -44, 6,
        -18, -8, -12,
      ],
      ["#b8ec4a", "#a4dc3e"],
      { light: 1.4, cut: strips(0.2, 22) },
    ),
    pane([-10, -20, -16, -38, -6, -56, 4, -38, 2, -22], "#fbffc8", {
      light: 1.9,
      outer: 3,
    }),
  ],
}
