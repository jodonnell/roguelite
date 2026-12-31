import { along, line, ring, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** Full, both of them. */
export const moonInABucket: FindLook = {
  colors: ["#a8c4ff", "#fffbe0", "#7a8cf0"],
  emblem: [
    pane(
      limb([-62, 10, -58, -60, 0, -88, 58, -60, 62, 10], [4.5, 5, 6, 5, 4.5]),
      ["#7a88b0"],
      {
        outer: 5,
        painted: { deep: "#34306c", high: "#dcecff", round: 5 },
      },
    ),
    pane(ellipse(0, -18, 47, 47), ["#f4ecc0", "#fff6d4"], {
      light: 1.45,
      cut: (x, y) => (x * 0.5 + y > -20 ? 1 : 0),
      painted: {
        deep: "#8a90d8",
        high: "#fffff0",
        round: 34,
        strokes: [
          wash(ring(-22, -44, 9, 7), 5, 0.3),
          wash(ring(28, -34, 6, 5), 4, 0.3),
          wash(ring(6, -54, 5, 4), 4, 0.25),
          line([-9, 6, 0, 10, 10, 5], 3, { paint: "#6c5c9c" }),
        ],
      },
    }),
    ...lampEye(
      { x: -16, y: -14, size: 8, color: "#6c78c8", high: "#e8f0ff", inward: 1 },
      "tired",
    ),
    ...lampEye(
      { x: 17, y: -14, size: 8, color: "#6c78c8", high: "#e8f0ff", inward: -1 },
      "tired",
    ),
    pane(
      [-66, 12, 66, 12, 50, 84, -50, 84],
      ["#a87048", "#b87e52", "#9a6440"],
      {
        isSharp: true,
        cut: strips(0, 27),
        painted: {
          deep: "#4c2454",
          high: "#f4c888",
          round: 24,
          hatch: 0.12,
          grain: Math.PI / 2,
          strokes: along([-54, 48, 54, 48], 5, (x) =>
            line([x, 24, x * 0.94, 50, x * 0.86, 78], 2.2, { strength: 0.6 }),
          ),
        },
      },
    ),
    ...[24, 68].map((y) =>
      pane(
        [
          -64 + (y - 24) * 0.22,
          y - 6,
          64 - (y - 24) * 0.22,
          y - 6,
          62 - (y - 24) * 0.22,
          y + 6,
          -62 + (y - 24) * 0.22,
          y + 6,
        ],
        "#7c8cb8",
        {
          isSharp: true,
          outer: 5,
          painted: { deep: "#38346c", high: "#e0ecff", round: 6 },
        },
      ),
    ),
    // It has spilled a little of its light.
    pane([-40, 8, -28, 8, -30, 34, -35, 42, -40, 32], "#fff6c8", {
      light: 1.6,
      outer: 5,
      painted: { deep: "#b0b0f0", high: "#ffffff", round: 6 },
    }),
  ],
}
