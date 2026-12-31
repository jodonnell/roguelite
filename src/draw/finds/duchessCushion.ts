import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** Something in it wants out. */
export const duchessCushion: FindLook = {
  colors: ["#ff9ae0", "#ffe2f6", "#d85ac0"],
  pops: 24,
  emblem: [
    pane(
      limb([-34, 40, 34, 48, -34, 60, 34, 68, -30, 80], [5, 5, 5, 5, 5]),
      "#b8c4dc",
      { outer: 6 },
    ),
    pane(
      [
        -78, -44, -40, -32, 0, -40, 40, -32, 78, -44, 66, -4, 78, 38, 40, 28, 0,
        38, -40, 28, -78, 38, -66, -4,
      ],
      ["#e65ac0", "#f27ad0", "#d048b0"],
      { cut: fan(0, -2, 8) },
    ),
    pane(ellipse(0, -4, 12, 11), "#ffd45a", { light: 1.3 }),
    ...[
      [-78, -46],
      [78, -46],
      [-78, 40],
      [78, 40],
    ].map(([x, y]) => pane(ellipse(x, y, 11, 11), "#ffc23e")),
    pane(
      [-26, -84, 0, -66, 26, -84, 20, -56, 0, -50, -20, -56],
      ["#ffd45a", "#ffe28a"],
      { isSharp: true, cut: strips(0, 18) },
    ),
  ],
}
