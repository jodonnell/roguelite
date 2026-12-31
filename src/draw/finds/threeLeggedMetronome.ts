import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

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
    pane(ellipse(-16, 36, 7, 8), "#fff8e0", { light: 1.4, outer: 5 }),
    pane(ellipse(16, 36, 7, 8), "#fff8e0", { light: 1.4, outer: 5 }),
    pane(ellipse(-14, 37, 3, 4), DARK, { light: 0.4, outer: 1 }),
    pane(ellipse(18, 37, 3, 4), DARK, { light: 0.4, outer: 1 }),
  ],
}
