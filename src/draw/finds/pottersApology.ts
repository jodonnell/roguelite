import { shards, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** Mended with more love than glue. */
export const pottersApology: FindLook = {
  colors: ["#ffb27a", "#fff0dc", "#e88a4a"],
  pops: 34,
  emblem: [
    pane(
      [-30, -58, -62, -18, -64, 24, -40, 74, 40, 74, 64, 24, 62, -18, 30, -58],
      ["#e88a50", "#f49c62", "#d87a44", "#ffb27a"],
      { cut: shards(44, 3) },
    ),
    pane([-38, -74, 38, -74, 34, -50, -34, -50], ["#ffd9a8", "#ffcb90"], {
      isSharp: true,
      cut: strips(0, 26),
    }),
    pane([-14, -26, 40, -8, 34, 12, -20, -6], "#fff4dc", {
      isSharp: true,
      light: 1.3,
    }),
    pane([-10, 12, 8, -40, 28, -34, 10, 18], "#fff4dc", {
      isSharp: true,
      light: 1.3,
    }),
    pane(limb([-26, 40, -10, 52, 10, 40], [4, 5, 4]), DARK, {
      light: 0.4,
      outer: 2,
    }),
    pane(ellipse(-32, 22, 6, 8), DARK, { light: 0.4, outer: 2 }),
    pane(ellipse(14, 26, 6, 8), DARK, { light: 0.4, outer: 2 }),
    ...[0, 1, 2, 3, 4].map((i) =>
      pane(
        ellipse(
          46 + Math.cos(i * 1.257) * 13,
          -72 + Math.sin(i * 1.257) * 13,
          9,
          9,
        ),
        "#9c7cf0",
        { outer: 4 },
      ),
    ),
    pane(ellipse(46, -72, 8, 8), "#ffd45a", { light: 1.4, outer: 4 }),
  ],
}
