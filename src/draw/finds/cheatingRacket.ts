import { along, line, ring, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const STRINGS = [-24, -8, 8, 24]

/** It keeps one eye on the ball, and the other on the umpire. */
export const cheatingRacket: FindLook = {
  colors: ["#ffd86a", "#f4ffd8", "#7ad86a"],
  pops: 34,
  emblem: [
    pane(limb([-22, 30, -50, 82], [9, 10]), ["#8a4a6a", "#a45c7c"], {
      cut: strips(1.1, 15),
      painted: {
        deep: "#3c1650",
        high: "#f0a8b0",
        round: 9,
        strokes: along([-28, 42, -48, 78], 4, (x, y) =>
          line([x - 10, y - 5, x, y + 1, x + 10, y + 5], 3),
        ),
      },
    }),
    pane(ellipse(12, -26, 58, 62), ["#e8a040", "#f4b454", "#dc9034"], {
      cut: (x, y) => Math.floor(((Math.atan2(y + 26, x - 12) + 3.2) / 6.4) * 5),
      painted: { deep: "#8a3c4c", high: "#fff0a0", round: 12, hatch: 0.1 },
    }),
    pane(ellipse(12, -26, 43, 47), ["#3f8c74"], {
      light: 1.05,
      outer: 5,
      painted: {
        deep: "#25406c",
        high: "#a8f0b0",
        round: 26,
        relief: 0.5,
        strokes: [
          ...STRINGS.flatMap((at) => [
            line([12 + at, -78, 12 + at, 26], 3, {
              paint: "#e8ffd8",
              width: [2.4],
              strength: 0.8,
            }),
            line([-34, -26 + at, 58, -26 + at], 3, {
              paint: "#e8ffd8",
              width: [2.4],
              strength: 0.8,
            }),
          ]),
          wash(ring(12, -26, 40, 44, 0.6, 2.6), 14, 0.5),
        ],
      },
    }),
    ...lampEye(
      {
        x: -6,
        y: -34,
        size: 15,
        color: "#ffd84e",
        high: "#fffbd0",
        inward: 1,
        dark: "#231640",
      },
      "sly",
    ),
    ...lampEye(
      {
        x: 31,
        y: -34,
        size: 15,
        color: "#ffd84e",
        high: "#fffbd0",
        inward: -1,
        dark: "#231640",
      },
      "sly",
    ),
    pane(ellipse(58, 58, 20, 20), ["#c8ec5a", "#dcf87a"], {
      light: 1.3,
      outer: 6,
      cut: (x) => (x > 58 ? 1 : 0),
      painted: {
        deep: "#5c9a4a",
        high: "#ffffc0",
        round: 16,
        strokes: [line([44, 48, 56, 58, 54, 76], 3, { paint: "#fffef0" })],
      },
    }),
  ],
}
