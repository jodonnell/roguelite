import { line, ring } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** A coin at one end, and a boot at the other. */
export const otherEnd: FindLook = {
  colors: ["#ffcf4a", "#fff4c8", "#5a9ae0"],
  emblem: [
    pane(
      limb([-46, -40, -6, -66, 26, -30, 6, 6, 34, 30], [6, 6, 6, 6, 6]),
      "#ffcf4a",
      {
        light: 1.4,
        outer: 6,
      },
    ),
    pane(ring(-52, -40, 32).slice(0, 48), "#f0b83c", {
      light: 1.3,
      painted: {
        deep: "#8a3c5c",
        high: "#fff4a8",
        round: 14,
        strokes: [line(ring(-52, -40, 20), 3), line([-52, -50, -52, -30], 4)],
      },
    }),
    pane(
      [8, 22, 46, 18, 50, 46, 80, 58, 88, 82, 4, 84],
      ["#2a6ac0", "#1f55a8"],
      {
        painted: {
          deep: "#160c4e",
          high: "#5ad0f0",
          round: 16,
          strokes: [
            line([6, 74, 46, 74, 86, 73], 4),
            line([10, 36, 48, 32], 4),
          ],
        },
      },
    ),
  ],
}
