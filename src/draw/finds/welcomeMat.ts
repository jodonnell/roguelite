import { between, line, spot, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const HAIR = ["#c88a4c", "#d89a58", "#b87a40"] as const
const COCONUT = { deep: "#58284c", high: "#ffe4a8" } as const

/** Seen from its edge, as it lies on a head: its middle is at 0, 0. */
export const matEdge: Glass = [
  pane(
    [
      -58, 8, -44, -4, 0, -9, 44, -4, 58, 8, 54, 17, 40, 8, 0, 4, -40, 8, -54,
      17,
    ],
    HAIR,
    {
      outer: 4.5,
      light: 1.2,
      cut: strips(0, 29),
      painted: { ...COCONUT, round: 6 },
    },
  ),
  pane(limb([-40, -5, 0, -10, 40, -5], [2.4, 2.8, 2.4]), "#8ff0d8", {
    outer: 2.5,
    light: 1.3,
  }),
]

const coil = (x: number) =>
  pane(
    limb(
      [x, 26, x + 15, 36, x - 13, 48, x + 15, 60, x - 11, 72, x + 6, 84],
      [5, 5, 5, 5, 5, 5],
    ),
    "#a4b4e4",
    {
      outer: 5,
      painted: { deep: "#3c4488", high: "#ffffff", round: 5 },
    },
  )

/** It is pleased to see everybody, from below. */
export const welcomeMat: FindLook = {
  colors: ["#ffcf8a", "#fff0c8", "#c8a4ff"],
  emblem: [
    coil(-40),
    coil(36),
    pane(
      [-88, 26, -56, -40, 0, -48, 58, -40, 88, 26, 44, 36, 0, 39, -44, 36],
      HAIR,
      {
        cut: strips(0, 59),
        light: 1.15,
        painted: {
          ...COCONUT,
          round: 14,
          hatch: 0.1,
          strokes: [
            // Bristles all around, and a border.
            ...between([-78, 26, -73, 16], [80, 26, 75, 16], 19, (points) =>
              line(points, 2.4, { strength: 0.6 }),
            ),
            line([-70, 12, -47, -30, 0, -37, 48, -30, 70, 12], 4.5, {
              paint: "#8a5ad0",
            }),
            // What it says is a smile.
            line([-36, -2, -14, 15, 14, 15, 36, -2], 7, { paint: "#3c1c48" }),
            spot([-31, -16, -23, -24, -14, -17, -22, -10], "#3c1c48"),
            spot([15, -17, 23, -24, 31, -16, 23, -10], "#3c1c48"),
            wash([-46, 27, 0, 31, 46, 27], 7, 0.4),
          ],
        },
      },
    ),
    // Whoever trod on it is on the way up.
    pane([-15, -58, 0, -86, 15, -58, 5, -61, -5, -61], "#c8a4ff", {
      isSharp: true,
      light: 1.45,
      outer: 5,
    }),
  ],
}
