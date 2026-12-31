import { between, line, spot, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const HAIR = ["#c88a4c", "#d89a58", "#b87a40"] as const
const COCONUT = { deep: "#58284c", high: "#ffe4a8" } as const

/** As it lies on a head, seen a little from above: its middle is at 0, 0. */
export const matEdge: Glass = [
  pane([-60, 12, -46, -12, 46, -12, 60, 12, 56, 20, -56, 20], HAIR, {
    isSharp: true,
    outer: 5,
    light: 1.25,
    cut: strips(0, 40),
    painted: {
      ...COCONUT,
      round: 7,
      strokes: [
        line([-44, 7, -36, -6, 0, -7, 36, -6, 44, 7], 4, { paint: "#8a5ad0" }),
        ...between([-54, 12, -54, 19], [54, 12, 54, 19], 13, (points) =>
          line(points, 2.6, { strength: 0.7 }),
        ),
      ],
    },
  }),
]

const coil = (x: number) =>
  pane(
    limb(
      [x - 16, 38, x + 17, 48, x - 17, 60, x + 17, 72, x - 14, 84],
      [7, 7, 7, 7, 7],
    ),
    ["#a4b4e4", "#c0ccf4"],
    {
      outer: 3.5,
      light: 1.3,
      painted: { deep: "#4c5498", high: "#ffffff", round: 6 },
    },
  )

/** It is pleased to see everybody, from below. */
export const welcomeMat: FindLook = {
  colors: ["#ffcf8a", "#fff0c8", "#c8a4ff"],
  emblem: [
    coil(-44),
    coil(44),
    pane([-88, 30, -56, -44, 56, -44, 88, 30, 86, 42, -86, 42], HAIR, {
      isSharp: true,
      cut: strips(0, 59),
      light: 1.15,
      painted: {
        ...COCONUT,
        round: 12,
        hatch: 0.1,
        strokes: [
          ...between([-80, 31, -81, 41], [80, 31, 81, 41], 21, (points) =>
            line(points, 3.4, { strength: 0.8 }),
          ),
          line(
            [-72, 23, -49, -34, 0, -35, 49, -34, 72, 23, 0, 24, -72, 23],
            5,
            {
              paint: "#8a5ad0",
            },
          ),
          // What it says is a smile.
          line([-32, -2, -13, 13, 13, 13, 32, -2], 7, { paint: "#3c1c48" }),
          spot([-29, -15, -21, -23, -12, -16, -20, -9], "#3c1c48"),
          spot([13, -16, 21, -23, 29, -15, 21, -9], "#3c1c48"),
          wash([-80, 28, 0, 29, 80, 28], 5, 0.4),
        ],
      },
    }),
    // Whoever trod on it is on the way up.
    pane([-19, -58, 0, -88, 19, -58, 7, -61, -7, -61], "#c8a4ff", {
      isSharp: true,
      light: 1.45,
      outer: 5,
    }),
  ],
}
