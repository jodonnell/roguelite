import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** It hangs in its bell with its eyes shut, and isn't asleep. */
export const unhurriedClapper: FindLook = {
  colors: ["#ffc62e", "#fff2b8", "#ff9ad0"],
  emblem: [
    pane(
      [
        -80, 34, -58, 4, -48, -50, -22, -82, 0, -88, 22, -82, 48, -50, 58, 4,
        80, 34,
      ],
      ["#d8883a", "#e89c44", "#c87430"],
      { cut: strips(0, 40) },
    ),
    // One looks into it from below.
    pane([-56, 32, -40, -4, -32, -46, 0, -66, 32, -46, 40, -4, 56, 32], DARK, {
      light: 0.6,
    }),
    pane(limb([0, -64, 0, 16], [7, 8]), "#b8c4dc"),
    pane(ellipse(0, 38, 40, 38), ["#ffe27a", "#ffd45a", "#ffc23e"], {
      cut: fan(0, 38, 6),
      light: 1.25,
    }),
    pane(limb([-26, 34, -17, 41, -8, 34], [3, 4, 3]), DARK, {
      light: 0.4,
      outer: 1,
    }),
    pane(limb([8, 34, 17, 41, 26, 34], [3, 4, 3]), DARK, {
      light: 0.4,
      outer: 1,
    }),
    pane(limb([-9, 57, 0, 60, 11, 54], [2.5, 3, 2.5]), DARK, {
      light: 0.4,
      outer: 1,
    }),
    // It has put its nightcap on.
    pane(
      [-34, 16, -18, -14, 14, -22, 52, 4, 58, 26, 34, 8, 36, 18, 0, 6],
      ["#ff9ad0", "#ffc4e4"],
      { cut: strips(0.5, 18) },
    ),
    pane(ellipse(58, 30, 10, 10), "#fff2fa", { light: 1.35, outer: 5 }),
  ],
}
