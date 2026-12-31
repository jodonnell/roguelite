import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** One blows in on the left, and whoever hears it is on duty. */
export const bosunsWhistle: FindLook = {
  colors: ["#8ff0d8", "#f0fff0", "#ffc84a"],
  emblem: [
    // It hangs on a ribbon.
    pane(
      limb([-14, 8, -26, 44, 4, 62, -8, 90], [9, 10, 10, 8]),
      ["#2a9ac0", "#3ab4d0"],
      { cut: strips(0.9, 24) },
    ),
    pane(
      [-44, 2, -20, -14, 32, -26, 34, -2, 6, 8, -20, 24],
      ["#e8a83a", "#f4c050"],
      {
        cut: strips(1.3, 26),
      },
    ),
    pane(
      limb([-84, 40, -64, 4, -28, -24, 16, -40, 50, -38], [9, 9, 10, 11, 10]),
      ["#ffd45e", "#ffe28a", "#ffc83e"],
      { light: 1.3, cut: strips(1.25, 30) },
    ),
    pane(ellipse(58, -12, 27, 26), ["#ffcf50"], {
      light: 1.3,
      painted: { deep: "#8a3a5a", high: "#fffbd0", round: 16 },
    }),
    pane([42, -42, 62, -48, 66, -34, 50, -28], "#2a1a50", { outer: 5 }),
    // What comes out of it.
    ...[
      [66, -64, 78, -86],
      [44, -66, 44, -90],
      [86, -50, 96, -62],
    ].map(([x, y, tipX, tipY]) =>
      pane([x - 5, y - 2, tipX, tipY, x + 6, y + 3], "#8ff0d8", {
        isSharp: true,
        light: 1.6,
        outer: 5,
      }),
    ),
  ],
}
