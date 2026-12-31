import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** Two gloves that never had a body. */
export const jestersApplause: FindLook = {
  colors: ["#ffd45a", "#fff6d0", "#5ad0b0"],
  pops: 56,
  emblem: [
    pane(
      [-50, 28, 50, 28, 44, 80, 0, 88, -44, 80],
      ["#48b8a0", "#ffd45a", "#8a6ae0"],
      { cut: strips(0.75, 25) },
    ),
    pane(ellipse(0, 28, 52, 13), ["#d8e0ec", "#b8c4d8"], {
      cut: strips(0, 40),
    }),
    ...[-1, 1].flatMap((side) => {
      const finger = (from: number, high: number, to: number) =>
        pane(limb([side * from, -12, side * to, high], [9, 8]), "#fffaf0", {
          light: 1.4,
          outer: 6,
        })
      return [
        pane(limb([side * 24, 28, side * 30, 6], [14, 14]), "#ffd45a"),
        finger(48, -48, 62),
        finger(38, -66, 46),
        finger(26, -68, 28),
        pane(limb([side * 22, -8, side * 6, -30], [8, 7]), "#fffaf0", {
          light: 1.4,
          outer: 6,
        }),
        pane(ellipse(side * 34, -10, 20, 19), "#fffaf0", {
          light: 1.4,
          outer: 6,
        }),
      ]
    }),
    pane(limb([-76, -68, -87, -78], [5, 3]), "#ffd45a", { outer: 4 }),
    pane(limb([0, -72, 0, -88], [5, 3]), "#ffd45a", { outer: 4 }),
    pane(limb([76, -68, 87, -78], [5, 3]), "#ffd45a", { outer: 4 }),
  ],
}
