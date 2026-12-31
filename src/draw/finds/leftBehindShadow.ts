import { fan, strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** Only the boots have gone on. */
export const leftBehindShadow: FindLook = {
  colors: ["#a98aff", "#e4d8ff", "#6a4fd8"],
  emblem: [
    pane(
      [
        -84, 66, -60, 20, -66, -30, -38, -66, 4, -84, 30, -58, 34, -20, 62, 6,
        48, 30, 56, 70, 20, 78, -30, 80,
      ],
      ["#5a48c0", "#6c58d4", "#4c3cac"],
      { cut: fan(-10, 0, 8, [44]), light: 0.95 },
    ),
    pane([-34, -28, -12, -34, -14, -16, -30, -14], "#f4ecff", {
      light: 1.6,
      isSharp: true,
      outer: 4,
    }),
    pane([2, -36, 22, -34, 20, -18, 4, -18], "#f4ecff", {
      light: 1.6,
      isSharp: true,
      outer: 4,
    }),
    pane(limb([-52, 24, -78, 10, -84, -14], [12, 10, 5]), "#6c58d4"),
    pane(
      [34, 84, 34, 54, 54, 50, 62, 66, 88, 70, 88, 86],
      ["#d98a4a", "#c8743a"],
      { cut: strips(0, 26) },
    ),
    pane([30, 48, 58, 44, 60, 58, 32, 62], "#ffd98a", { isSharp: true }),
  ],
}
