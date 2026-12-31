import { strips } from "@/src/draw/glass/cuts"
import { EYE_LIGHT, lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** A pepper mill that would so have liked to be a large one. */
export const wrongMill: FindLook = {
  colors: ["#d88a4c", "#fff0d2", "#6a4058"],
  emblem: [
    pane(limb([4, -66, 36, -76, 58, -66], [6, 6, 6]), "#8fa4bc"),
    pane(ellipse(62, -60, 11, 11), "#ffc83e", { outer: 5 }),
    pane([-14, -56, -10, -84, 10, -84, 14, -56], "#ffc83e", { light: 1.2 }),
    pane(
      [-40, -30, -36, -52, -18, -64, 18, -64, 36, -52, 40, -30],
      ["#d88a4c", "#e8a060"],
      { cut: strips(0, 26) },
    ),
    pane(
      [
        -34, -30, 34, -30, 30, -8, 24, 10, 32, 34, 44, 54, 44, 72, -44, 72, -44,
        54, -32, 34, -24, 10, -30, -8,
      ],
      ["#c8743c", "#d88a4c", "#b8642e"],
      { cut: strips(0, 23) },
    ),
    pane([-32, 34, 32, 34, 40, 52, -40, 52], "#fff0d2", {
      isSharp: true,
      outer: 5,
    }),
    ...[-20, 0, 20].map((x) =>
      pane(ellipse(x, 43, 5, 5), "#3a2036", { light: 0.6, outer: 2 }),
    ),
    ...[-13, 13].flatMap((x, i) =>
      lampEye(
        {
          x,
          y: -12,
          size: 9,
          color: EYE_LIGHT,
          high: "#fff8c0",
          dark: DARK,
          inward: i ? -1 : 1,
        },
        "tired",
      ),
    ),
    ...[
      [-66, 60, 9],
      [-60, 80, 7],
      [64, 74, 9],
      [74, 54, 6],
    ].map(([x, y, size]) =>
      pane(ellipse(x, y, size, size), "#8a5470", { outer: 4 }),
    ),
  ],
}
