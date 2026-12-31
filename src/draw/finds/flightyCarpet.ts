import { between, line, spot, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const PLUM = ["#7a54c8", "#8a64d8", "#6c48b8"] as const
const CLOTH = { deep: "#2c2070", high: "#e8d4ff" } as const

/** Each piece of it is so long. The feet stand on 0, and it hangs down from there. */
export const TILE = 38
const THICK = 24
export const carpetPiece: Glass = [
  // What one can drop through has a slim edge of ice.
  pane([-20, 0, 20, 0, 20, THICK, -20, THICK], PLUM, {
    isSharp: true,
    outer: 4,
    light: 1.15,
    painted: {
      ...CLOTH,
      round: 6,
      strokes: [
        spot([0, 6, 9, 14, 0, 22, -9, 14], "#ffc85a"),
        line([-20, 20, -9, 20], 3, { paint: "#8ff0d8" }),
        line([9, 20, 20, 20], 3, { paint: "#8ff0d8" }),
      ],
    },
  }),
  pane([-20, -1, 20, -1, 20, 5, -20, 5], "#dff6ff", {
    isSharp: true,
    outer: 2,
    light: 1.5,
  }),
]

/** Its end, with a fringe to the right. */
export const fringe: Glass = [2, 11, 20].map((y) =>
  pane(limb([-3, y, 9, y + 2, 17, y + 5], [3.4, 3, 1.5]), "#ffd890", {
    outer: 3,
    light: 1.3,
  }),
)

/** What is not unrolled yet, seen from its end. */
export const carpetRoll: Glass = [
  pane(ellipse(0, 0, 21, 21), PLUM, {
    outer: 5,
    light: 1.15,
    painted: {
      ...CLOTH,
      round: 14,
      strokes: [
        line([14, 2, 6, 13, -8, 11, -13, -2, -5, -11, 6, -7, 5, 2, -2, 3], 4, {
          paint: "#ffc85a",
        }),
      ],
    },
  }),
]

/** Around whoever it has come down on. As wide and as high as 100, on its middle. */
export const wrapped: Glass = [
  pane(
    [
      -50, -30, -22, -44, 24, -44, 50, -28, 54, 4, 46, 38, 18, 48, -24, 48, -48,
      36, -54, 2,
    ],
    PLUM,
    {
      outer: 6,
      light: 1.15,
      cut: strips(1.35, 31),
      painted: {
        ...CLOTH,
        round: 24,
        hatch: 0.12,
        strokes: [
          ...between(
            [-54, -20, 0, -6, 52, -22],
            [-50, 34, 0, 48, 48, 32],
            3,
            (points) => line(points, 5, { paint: "#ffc85a" }),
          ),
          wash([-52, 4, 0, 18, 52, 2], 7, 0.5),
        ],
      },
    },
  ),
  // One corner of it is tucked in.
  pane([22, -44, 50, -28, 53, 8, 34, 20, 18, -8], ["#9a74e4"], {
    outer: 4,
    light: 1.2,
    painted: {
      ...CLOTH,
      round: 12,
      strokes: [line([26, -30, 42, -18, 45, 6], 3, { paint: "#8ff0d8" })],
    },
  }),
]

/** It would rather be off, and one corner of it is testing the air. */
export const flightyCarpet: FindLook = {
  colors: ["#b48aff", "#ffe2a0", "#8ff0d8"],
  emblem: [
    ...[-34, -14, 6, 26].map((x) =>
      pane(limb([x, 50 - x / 6, x - 3, 68, x - 8, 80], [4, 4, 2]), "#ffd890", {
        outer: 4,
        light: 1.25,
      }),
    ),
    pane(
      [
        -46, 58, -58, 20, -36, -18, -44, -54, -14, -70, 26, -62, 60, -78, 74,
        -58, 54, -30, 66, 6, 46, 40, 6, 46, -20, 62,
      ],
      PLUM,
      {
        cut: strips(0.35, 46),
        light: 1.15,
        painted: {
          ...CLOTH,
          round: 18,
          grain: 1.2,
          strokes: [
            line(
              [-36, 44, -45, 20, -24, -18, -31, -46, -10, -57, 26, -50],
              4.5,
              {
                paint: "#ffc85a",
              },
            ),
            line([26, -50, 46, -56, 42, -30, 52, 4, 38, 28, 4, 34], 4.5, {
              paint: "#ffc85a",
            }),
            wash([-52, 22, -10, 10, 30, 22, 60, 4], 9, 0.55),
            wash([-38, -22, 0, -34, 52, -26], 9, 0.4, "light"),
            line([-22, 20, 4, 8, 28, 18], 3.5, { paint: "#8ff0d8" }),
          ],
        },
      },
    ),
    // The one eye that all such carpets have in their middle.
    pane([-20, -10, 4, -30, 30, -14, 6, 4], ["#ffd890", "#ffe9b8"], {
      light: 1.35,
      outer: 5,
      cut: (x) => (x > 5 ? 1 : 0),
      painted: { deep: "#c06a4c", high: "#fff8dc", round: 9 },
    }),
    pane(ellipse(6, -13, 7, 8), "#35206c", { light: 0.6, outer: 2 }),
    pane(ellipse(8, -16, 2.4, 2.6), "#ffffff", { light: 1.6, outer: 0 }),
  ],
}
