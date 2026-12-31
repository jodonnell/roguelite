import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** As good as gone, and never so bright. */
export const lastCandleEnd: FindLook = {
  colors: ["#bfe4ff", "#ffffff", "#7ab4ff"],
  emblem: [
    pane(ellipse(0, 62, 70, 20), ["#ffc23e", "#e8a030", "#ffd45a"], {
      cut: strips(0, 34),
    }),
    pane(limb([62, 60, 84, 50, 82, 72, 62, 70], [6, 6, 6, 6]), "#ffc23e"),
    pane(
      [-34, 60, -38, 22, -22, 8, -4, 16, 14, 6, 36, 20, 34, 60, 0, 66],
      ["#f4ecd8", "#fff8e8", "#e4d8c0"],
      { cut: strips(0, 24), light: 1.35 },
    ),
    pane([-48, 58, -40, 30, -30, 34, -28, 60], "#fff8e8", { light: 1.35 }),
    pane(
      [-4, 14, -26, -10, -22, -44, -4, -62, 6, -90, 18, -58, 30, -34, 24, -6],
      ["#8cc4ff", "#a4d4ff"],
      { light: 1.4, cut: strips(1.5, 30) },
    ),
    pane([0, 6, -10, -12, -4, -34, 4, -48, 12, -26, 12, -8], "#f4fbff", {
      light: 1.9,
      outer: 4,
    }),
  ],
}
