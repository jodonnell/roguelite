import { between, line, ring, spot, wash } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** A flower that is going somewhere. */
export const bouquetBoots: FindLook = {
  colors: ["#e29aff", "#fff0c8", "#e0984a"],
  emblem: [
    pane(limb([-14, 20, -10, -12, 4, -36], [8, 7, 6]), "#4cb46c", {
      outer: 5,
      painted: { deep: "#0e4a50", high: "#d0f8a0", round: 7 },
    }),
    pane([-12, 2, -34, -16, -62, -18, -72, -4, -50, 6, -28, 12], "#3fae6a", {
      outer: 5,
      painted: {
        deep: "#0e4a50",
        high: "#c0f098",
        round: 10,
        strokes: [line([-18, 5, -40, -6, -64, -8], 3)],
      },
    }),
    // The bloom looks where it wants to go.
    pane(
      [
        -8, -46, 0, -70, 20, -84, 44, -82, 66, -72, 84, -52, 76, -44, 74, -26,
        58, -24, 48, -10, 34, -18, 16, -20, 2, -28,
      ],
      ["#c065f5", "#d27cff"],
      {
        light: 1.2,
        cut: (x, y) => (y + x * 0.4 > -36 ? 1 : 0),
        painted: {
          deep: "#4a1aa0",
          high: "#ffc4ff",
          round: 26,
          strokes: [
            ...between(
              [0, -56, 24, -74, 72, -56],
              [6, -34, 30, -28, 50, -18],
              4,
              (points) => line(points, 2.4, { strength: 0.55 }),
            ),
            ...[
              [54, -42, 6],
              [40, -32, 5],
              [38, -50, 4.4],
            ].map(([x, y, size]) =>
              spot(ring(x, y, size, size).slice(0, 24), "#fff0c8", {
                strength: 0.95,
              }),
            ),
          ],
        },
      },
    ),
    pane(
      [-46, 4, 20, 4, 20, 36, 44, 46, 66, 52, 76, 68, 72, 80, -48, 80, -50, 46],
      ["#c8823a", "#dc9848"],
      {
        light: 1.2,
        cut: (x, y) => (x > 14 && y > 34 ? 1 : 0),
        painted: {
          deep: "#5a2450",
          high: "#ffe6a4",
          round: 24,
          hatch: 0.12,
          strokes: [
            ...[18, 32, 46].map((y) =>
              line([-8, y - 4, 10, y + 1, 26, y - 3], 5, { paint: "#fff0c8" }),
            ),
            wash([-36, 14, -40, 40, -36, 62], 12, 0.35),
          ],
        },
      },
    ),
    pane([-54, -6, 28, -6, 26, 14, -52, 14], "#5fc87e", {
      painted: { deep: "#0e4a50", high: "#dcffa8", round: 10 },
    }),
    pane([-54, 74, 80, 74, 80, 88, -20, 88, -24, 84, -54, 88], "#6a3a5a", {
      outer: 5,
      painted: { deep: "#28103c", high: "#e8a8c0", round: 6 },
    }),
  ],
}
