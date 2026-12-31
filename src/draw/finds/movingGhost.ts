import { alongLines, between, line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** With a cap for work, and somebody's best chair. */
export const movingGhost: FindLook = {
  colors: ["#c8f0dc", "#ffffff", "#e8a868"],
  pops: 56,
  emblem: [
    pane(
      [
        -46, 88, -60, 50, -56, -6, -42, -44, -12, -60, 18, -46, 30, -10, 34, 40,
        44, 74, 24, 66, 10, 86, -8, 68, -24, 88,
      ],
      ["#a8dcd0", "#bcece0", "#9accc8"],
      {
        light: 1.2,
        cut: alongLines([-30, -60, -26, 10, -36, 90], [6, -60, 8, 10, 4, 90]),
        painted: {
          deep: "#4c6cb0",
          high: "#f8fff0",
          round: 28,
          strokes: [
            ...between(
              [-44, 20, -46, 50, -40, 78],
              [24, 20, 28, 46, 28, 60],
              4,
              (points) => line(points, 3, { paint: "shade", strength: 0.5 }),
            ),
            wash([-50, -8, -52, 34, -42, 70], 16, 0.4),
            line([-20, 2, -11, 6, -2, 2], 3, { paint: "#38406c" }),
          ],
        },
      },
    ),
    ...lampEye(
      {
        x: -26,
        y: -18,
        size: 10,
        color: "#ffe28a",
        high: "#fffbe0",
        inward: 1,
        dark: "#28284c",
      },
      "tired",
    ),
    ...lampEye(
      {
        x: 5,
        y: -18,
        size: 10,
        color: "#ffe28a",
        high: "#fffbe0",
        inward: -1,
        dark: "#28284c",
      },
      "tired",
    ),
    pane(
      [
        -52, -36, -46, -66, -20, -80, 8, -72, 20, -48, 46, -42, 44, -32, 10,
        -34, -20, -40,
      ],
      ["#a8664c", "#b87654"],
      {
        cut: (x) => (x > -14 ? 1 : 0),
        painted: {
          deep: "#4c2458",
          high: "#f8c084",
          round: 14,
          hatch: 0.12,
          strokes: [line([-48, -44, -16, -50, 18, -44], 3)],
        },
      },
    ),
    // The chair, legs up.
    ...[
      [38, -20, 32, -62],
      [76, -20, 82, -62],
    ].map((points) =>
      pane(limb(points, [6, 4.5]), "#d8923c", {
        outer: 5,
        painted: { deep: "#7c344c", high: "#ffe89c", round: 6 },
      }),
    ),
    pane([28, -24, 86, -24, 84, -6, 30, -6], "#c0507c", {
      outer: 6,
      painted: { deep: "#54206c", high: "#ffb0c4", round: 9 },
    }),
    pane(
      limb(
        [34, -4, 30, 26, 38, 54, 58, 60, 78, 54, 85, 26, 80, -4],
        [5, 5, 6, 7, 6, 5, 5],
      ),
      "#d8923c",
      {
        outer: 5,
        painted: { deep: "#7c344c", high: "#ffe89c", round: 6 },
      },
    ),
    pane(limb([57, -4, 57, 52], [4.5, 4.5]), "#e8a850", {
      outer: 4,
      painted: { deep: "#7c344c", high: "#ffe89c", round: 5 },
    }),
    pane(limb([10, 20, 30, 18, 48, 6], [9, 9, 8]), "#bcece0", {
      light: 1.25,
      outer: 6,
      painted: { deep: "#4c6cb0", high: "#f8fff0", round: 9 },
    }),
  ],
}
