import { line, ring, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** A lamp of a face over a high collar, and one long finger. */
export const librariansShush: FindLook = {
  colors: ["#b8a8ff", "#fff4dc", "#5ac8c0"],
  pops: 60,
  emblem: [
    pane(
      [-66, 88, -58, 48, -26, 30, 26, 30, 58, 48, 66, 88],
      ["#4a3c8c", "#5a4aa4"],
      {
        cut: strips(0, 34),
        painted: {
          deep: "#2a1a5c",
          high: "#a898f0",
          round: 20,
          hatch: 0.12,
          strokes: [line([0, 40, -2, 86], 3)],
        },
      },
    ),
    pane(ellipse(0, -72, 20, 17), "#7c6a9c", {
      outer: 6,
      painted: {
        deep: "#3c2464",
        high: "#dccce8",
        round: 14,
        strokes: [
          line([-14, -76, 0, -66, 13, -78], 2.4),
          line([-10, -84, 2, -76, 10, -86], 2),
        ],
      },
    }),
    pane(
      [
        -52, -8, -48, -44, -24, -64, 0, -68, 24, -64, 48, -44, 52, -8, 40, 26,
        14, 48, -14, 48, -40, 26,
      ],
      ["#f0d0a8", "#f8dcb8"],
      {
        light: 1.15,
        cut: (x) => (x > 6 ? 1 : 0),
        painted: {
          deep: "#a86c84",
          high: "#fff4d0",
          round: 30,
          strokes: [
            wash([-44, -30, -36, 14, -12, 40], 16, 0.4),
            // What hair there is, drawn tight.
            ...[-34, -18, 18, 34].map((x) =>
              line([x * 1.1, -34, x * 0.7, -52, x * 0.2, -66], 2.6, {
                paint: "#6a5488",
              }),
            ),
            line([-15, 30, 0, 27, 15, 31], 3.4, { paint: "#8a3c64" }),
          ],
        },
      },
    ),
    ...[-1, 1].flatMap((side) => [
      pane(ellipse(side * 23, -14, 21, 19), "#2a2450", {
        light: 0.6,
        outer: 6,
        painted: {
          strokes: [
            line(ring(side * 23, -14, 17, 15), 2, {
              paint: "#ffd868",
              width: [2],
            }),
          ],
        },
      }),
      ...lampEye(
        {
          x: side * 23,
          y: -13,
          size: 11,
          color: "#8af0dc",
          high: "#f4fff0",
          inward: side < 0 ? 1 : -1,
        },
        "sly",
      ),
    ]),
    pane(limb([28, 92, 14, 62, 5, 38, 2, 4], [15, 13, 8, 7]), ["#ffe0b8"], {
      light: 1.3,
      outer: 6,
      painted: {
        deep: "#b87488",
        high: "#fff8dc",
        round: 10,
        strokes: [
          line([-3, 24, 4, 27, 10, 24], 2.4),
          line([4, 45, 11, 47, 18, 43], 2.4),
          line([-2, 8, 2, 4, 6, 8], 2.4),
        ],
      },
    }),
  ],
}
