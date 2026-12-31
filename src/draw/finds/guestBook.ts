import { alongLines, line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import { limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

const eye = (x: number, inward: 1 | -1) =>
  lampEye(
    {
      x,
      y: -36,
      size: 11,
      color: "#fff0a8",
      high: "#fffbe0",
      inward,
      dark: "#28284c",
    },
    "sly",
  )

/** Somebody gets up out of it who has just signed, and still has the feather. */
export const guestBook: FindLook = {
  colors: ["#9cf0dc", "#e8fff4", "#ffd07a"],
  pops: 40,
  emblem: [
    pane(limb([36, 18, 52, -22, 74, -72], [5, 13, 5]), ["#ffd07a", "#ffbe5c"], {
      cut: alongLines([40, 20, 76, -74]),
      painted: { deep: "#a04c4c", high: "#fff4c0", round: 10 },
    }),
    pane(
      [
        -34, 40, -44, 6, -42, -34, -28, -66, -2, -80, 22, -66, 34, -34, 32, 8,
        44, 26, 34, 42,
      ],
      ["#8ce0d0", "#a4ecdc", "#7cd0c8"],
      {
        light: 1.25,
        cut: alongLines([-20, -80, -16, 0, -24, 50], [12, -80, 12, 0, 18, 50]),
        painted: {
          deep: "#3c5cac",
          high: "#f8fff0",
          round: 26,
          strokes: [
            wash([-34, -30, -36, 6, -26, 30], 14, 0.4),
            line([-14, -14, -3, -8, 8, -14], 3.5, { paint: "#28284c" }),
          ],
        },
      },
    ),
    ...eye(-17, 1),
    ...eye(12, -1),
    pane([-84, 34, -44, 22, 0, 38, 0, 78, -44, 64, -84, 74], "#fff0d0", {
      light: 1.2,
      painted: {
        deep: "#b86c70",
        high: "#ffffff",
        round: 12,
        strokes: [
          line([-70, 44, -44, 37, -18, 46], 3, { paint: DARK }),
          line([-70, 56, -44, 49, -30, 52], 3, { paint: DARK }),
        ],
      },
    }),
    pane([84, 34, 44, 22, 0, 38, 0, 78, 44, 64, 84, 74], "#ffe6bc", {
      light: 1.15,
      painted: {
        deep: "#b86c70",
        high: "#ffffff",
        round: 12,
        strokes: [line([20, 47, 44, 37, 68, 44], 3, { paint: DARK })],
      },
    }),
    pane(
      [
        -88, 72, -44, 62, 0, 78, 44, 62, 88, 72, 88, 86, 44, 78, 0, 90, -44, 78,
        -88, 86,
      ],
      ["#7848b8", "#8c58cc"],
      { painted: { deep: "#38206c", high: "#d0a0ff", round: 8 } },
    ),
  ],
}
