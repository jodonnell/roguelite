import { ellipse } from "@/src/draw/glass/shapes"
import { strips } from "@/src/draw/glass/cuts"
import { type FindLook, pane } from "./look"

const candle = (x: number, y: number) => [
  pane([x - 9, y - 30, x + 9, y - 30, x + 9, y, x - 9, y], "#fff0c8", {
    isSharp: true,
    light: 1.3,
  }),
  pane(
    [x, y - 66, x + 11, y - 44, x + 6, y - 33, x - 6, y - 33, x - 11, y - 44],
    "#ffd24a",
    {
      light: 1.7,
      outer: 5,
    },
  ),
]

/** Whoever is in it still has their boots on. */
export const barelyUsedChandelier: FindLook = {
  colors: ["#ffc84a", "#fff2b8", "#e08a2a"],
  emblem: [
    pane([-6, -88, 6, -88, 6, 0, -6, 0], "#d89a34", { isSharp: true }),
    // Two boots, and they kick.
    pane(
      [-34, 22, -14, 22, -14, 58, -4, 72, -6, 82, -44, 80, -40, 58],
      "#7a5ab8",
    ),
    pane([10, 22, 30, 22, 36, 50, 52, 56, 52, 68, 16, 74, 12, 52], "#8a6ad0"),
    ...candle(-62, 2),
    ...candle(0, -14),
    ...candle(62, 2),
    pane(
      [
        -82, 2, -50, 10, 0, 14, 50, 10, 82, 2, 74, 24, 40, 36, 0, 40, -40, 36,
        -74, 24,
      ],
      ["#ffb83a", "#e89a2c", "#ffc858"],
      { cut: strips(0, 24), light: 1.2 },
    ),
    pane(ellipse(0, 26, 9), "#fff2b8", { light: 1.6, outer: 4 }),
  ],
}
