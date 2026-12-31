import { lampEye } from "@/src/draw/glass/gaze"
import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const STRING = ["#ffe0a0", "#fff0c8", "#f4c880"]

/** A bow that would rather be at home. */
export const homesickString: FindLook = {
  colors: ["#ffb0c8", "#fff0c8", "#7ae4ee"],
  emblem: [
    pane(limb([-8, 6, -34, 36, -24, 62, -46, 86], [8, 8, 8, 6]), STRING, {
      cut: strips(0.9, 18),
    }),
    pane(limb([8, 6, 36, 34, 28, 60, 54, 82], [8, 8, 8, 6]), STRING, {
      cut: strips(-0.9, 18),
    }),
    pane(
      [-6, -8, -34, -54, -72, -56, -84, -26, -62, 2, -28, 8],
      ["#ff9ab8", "#ffb4c8"],
      { light: 1.2, cut: strips(0.4, 30) },
    ),
    pane(
      [6, -8, 34, -54, 72, -56, 84, -26, 62, 2, 28, 8],
      ["#ff9ab8", "#ffb4c8"],
      { light: 1.2, cut: strips(-0.4, 30) },
    ),
    pane(ellipse(0, -4, 25, 24), "#ffd890", {
      light: 1.2,
      painted: { deep: "#8a3a7a", high: "#fffbd0", round: 14 },
    }),
    ...[-9, 9].flatMap((x) =>
      lampEye(
        {
          x,
          y: -6,
          size: 5,
          color: "#ff9e1a",
          high: "#fffbd0",
          inward: x < 0 ? 1 : -1,
        },
        "tired",
      ),
    ),
    pane([14, 14, 24, 32, 18, 42, 8, 40, 7, 28], "#7ae4ee", {
      light: 1.5,
      outer: 5,
    }),
  ],
}
