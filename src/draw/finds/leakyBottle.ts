import { alongLines, line, ring, wash } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { type FindLook, pane } from "./look"

/** It falls down, with its round end first. */
export const warmDrop: Glass = [
  pane(
    [0, -20, 8, -4, 11, 6, 7, 15, 0, 18, -7, 15, -11, 6, -8, -4],
    "#8ff0f0",
    {
      light: 1.5,
      outer: 4,
      painted: { deep: "#3a7ad0", high: "#ffffff", round: 7 },
    },
  ),
]

/** In a knitted cover, with a plaster that doesn't help. */
export const bottle: Glass = [
  pane([-17, -84, 17, -84, 21, -66, -21, -66], "#ffd05a", {
    light: 1.3,
    painted: { deep: "#a85a3c", high: "#fff8c4", round: 8 },
  }),
  pane([-14, -68, 14, -68, 17, -46, -17, -46], "#d88ac0", {
    painted: { deep: "#5c2c84", high: "#ffe0f0", round: 8 },
  }),
  pane(
    [
      -20, -52, 20, -52, 46, -42, 54, -20, 50, 20, 54, 56, 40, 74, 0, 78, -40,
      74, -54, 56, -50, 20, -54, -20, -46, -42,
    ],
    ["#d684bc", "#f0b0d4", "#c874b4"],
    {
      light: 1.2,
      cut: alongLines([-70, -8, 70, -8], [-70, 34, 70, 34]),
      painted: {
        deep: "#5a2a84",
        high: "#fff0e0",
        round: 26,
        hatch: 0.1,
        strokes: [
          ...[-26, 0, 26].flatMap((x) =>
            [-28, 12, 54].map((y) =>
              line([x - 8, y - 6, x, y + 5, x + 8, y - 6], 3, {
                strength: 0.6,
              }),
            ),
          ),
          wash([-46, 60, 0, 72, 42, 60], 12, 0.3),
        ],
      },
    },
  ),
  // The plaster, and what comes out from under it.
  pane([14, 28, 42, 16, 48, 32, 20, 45], "#ffe8b0", {
    light: 1.35,
    outer: 4,
    isSharp: true,
  }),
]

export const leakyBottle: FindLook = {
  colors: ["#8ff0e8", "#ffffff", "#ff9ad0"],
  emblem: [
    ...bottle,
    pane(
      ring(0, 0, 1)
        .flatMap((_, i, all) =>
          i % 2 ? [] : [44 + all[i] * 15, 62 + all[i + 1] * 17],
        )
        .slice(0, 24),
      "#8ff0f0",
      {
        light: 1.5,
        outer: 5,
        painted: { deep: "#3a7ad0", high: "#ffffff", round: 9 },
      },
    ),
  ],
}
