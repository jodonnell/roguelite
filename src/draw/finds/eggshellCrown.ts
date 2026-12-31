import { shards, strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** Heavy lies nothing on this head. */
export const eggshellCrown: FindLook = {
  colors: ["#fff0b8", "#ffffff", "#7ad8c8"],
  emblem: [
    pane(
      [
        -66, 34, -70, -8, -52, -50, -38, -14, -20, -70, 0, -22, 22, -76, 38,
        -16, 54, -52, 70, -6, 66, 34,
      ],
      ["#a8ecdc", "#8fdcd8", "#c4f4e0", "#fff0c4"],
      { isSharp: true, light: 1.3, cut: shards(38, 5) },
    ),
    pane(
      [
        -70, 28, -36, 40, 0, 44, 36, 40, 70, 28, 66, 60, 34, 72, 0, 76, -34, 72,
        -66, 60,
      ],
      ["#ffc23e", "#ffd45a", "#f0ac34"],
      { cut: strips(0, 28) },
    ),
    pane(ellipse(0, 58, 12, 11), "#7a5ae0", { light: 1.4, outer: 6 }),
    pane(ellipse(-42, 52, 8, 8), "#a47cf0", { light: 1.3, outer: 5 }),
    pane(ellipse(42, 52, 8, 8), "#a47cf0", { light: 1.3, outer: 5 }),
    ...[
      [-52, -54],
      [-20, -74],
      [22, -80],
      [54, -56],
    ].map(([x, y]) =>
      pane(ellipse(x, y, 8, 8), "#ffb83a", { light: 1.4, outer: 5 }),
    ),
  ],
}
