import { along, line, ring } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

export const THREAD = "#6cd8ff"

/** Two stitches crosswise, that hold somebody. */
export const crossStitch: Glass = [
  pane(limb([-15, -13, 0, 0, 15, 13], [3, 5, 3]), "#a8e8ff", {
    outer: 4,
    light: 1.4,
  }),
  pane(limb([15, -13, 0, 0, -15, 13], [3, 5, 3]), "#e4f8ff", {
    outer: 4,
    light: 1.45,
  }),
]

/** She is long gone, and it goes on without her. */
export const darningNeedle: FindLook = {
  colors: ["#a8e8ff", "#f0fbff", "#ffb4dc"],
  emblem: [
    // The reel that all of it comes from.
    pane([-62, 4, 26, 4, 22, 68, -58, 68], ["#58c4f0", "#74d4f8"], {
      light: 1.15,
      cut: strips(1.45, 16),
      inner: 2.6,
      painted: {
        deep: "#3448a0",
        high: "#e8fbff",
        round: 22,
        strokes: along([-20, 10, -20, 64], 5, (_, y) =>
          line([-56, y + 5, -18, y + 8, 20, y - 2], 1.8, { strength: 0.35 }),
        ),
      },
    }),
    ...[
      [-70, -14, 34, -14, 30, 8, -66, 8],
      [-66, 64, 30, 64, 36, 84, -72, 84],
    ].map((points) =>
      pane(points, "#c88a5a", {
        painted: { deep: "#4c2454", high: "#ffd8a0", round: 7, hatch: 0.1 },
      }),
    ),
    ...lampEye(
      {
        x: -36,
        y: 34,
        size: 9,
        color: "#fff0a0",
        high: "#ffffe0",
        dark: DARK,
        inward: 1,
      },
      "tired",
    ),
    ...lampEye(
      {
        x: -4,
        y: 34,
        size: 9,
        color: "#fff0a0",
        high: "#ffffe0",
        dark: DARK,
        inward: -1,
      },
      "tired",
    ),
    pane(
      limb(
        [24, 56, 52, 58, 66, 34, 48, 10, 60, -20, 80, -40, 74, -68, 56, -66],
        [3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3],
      ),
      THREAD,
      { outer: 5, light: 1.35 },
    ),
    pane(
      limb([-78, 44, -30, -8, 20, -46, 52, -72, 70, -84], [2, 7, 9, 10, 4]),
      ["#dcecff"],
      {
        light: 1.35,
        painted: { deep: "#6c78c8", high: "#ffffff", round: 8 },
      },
    ),
    pane(limb([50, -70, 60, -77], [4, 4]), DARK, { light: 0.4, outer: 0 }),
    // The button that it is to sew on.
    pane(ellipse(-52, -50, 21, 21), "#ffa8d4", {
      light: 1.25,
      painted: {
        deep: "#8a4cb0",
        high: "#fff0f8",
        round: 9,
        strokes: [
          line(ring(-52, -50, 13, 13), 2, { strength: 0.6 }),
          line([-58, -56, -57, -55], 6),
          line([-46, -56, -45, -55], 6),
          line([-58, -44, -57, -43], 6),
          line([-46, -44, -45, -43], 6),
        ],
      },
    }),
  ],
}
