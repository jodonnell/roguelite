import { eyes } from "@/src/draw/foes/pieces"
import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** The fourth leg was never found. */
export const threeLeggedMetronome: FindLook = {
  colors: ["#ffb85a", "#fff0c8", "#e08a3a"],
  isBlow: true,
  emblem: [
    pane(limb([-34, 50, -52, 86], [9, 6]), "#a8683a"),
    pane(limb([0, 52, 2, 88], [9, 6]), "#a8683a"),
    pane(limb([34, 50, 54, 86], [9, 6]), "#a8683a"),
    pane(
      [-24, -76, 24, -76, 56, 54, -56, 54],
      ["#d98a48", "#e89c56", "#c87a3c"],
      { isSharp: true, cut: strips(0, 28) },
    ),
    pane([-14, -58, 14, -58, 32, 18, -32, 18], ["#6fd4cc", "#8ae4d4"], {
      isSharp: true,
      light: 1.2,
      cut: strips(1.57, 26),
    }),
    pane(limb([0, 20, 52, -72], [5, 4]), "#6a5ac8", { outer: 6 }),
    pane([26, -46, 48, -34, 40, -14, 16, -28], "#ffd45a", {
      isSharp: true,
      light: 1.4,
    }),
    ...eyes(
      {
        at: [
          [-16, 36],
          [16, 36],
        ],
        size: 8,
      },
      "calm",
    ),
  ],
}
