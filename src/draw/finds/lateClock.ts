import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** It is on its way. */
export const lateClock: FindLook = {
  colors: ["#c4a4ff", "#f6eeff", "#8a6ae0"],
  pops: 34,
  emblem: [
    pane(limb([-22, 54, -44, 76, -66, 72], [8, 8, 9]), "#c8843a"),
    pane(limb([22, 54, 38, 82, 62, 84], [8, 8, 9]), "#c8843a"),
    pane(ellipse(-34, -62, 22, 17), ["#ffc23e", "#ffd45a"], {
      cut: strips(0.6, 22),
    }),
    pane(ellipse(34, -62, 22, 17), ["#ffc23e", "#ffd45a"], {
      cut: strips(-0.6, 22),
    }),
    pane(ellipse(0, 4, 64, 62), ["#8a6ae0", "#9c7cf0", "#7c5cd0"], {
      cut: fan(0, 4, 10),
    }),
    pane(ellipse(0, 4, 47, 46), ["#fff8e6", "#ffeecc"], {
      light: 1.25,
      cut: fan(0, 4, 4),
    }),
    pane(limb([0, 4, -4, -30], [5, 3]), DARK, { light: 0.5, outer: 2 }),
    pane(limb([0, 4, -26, 12], [5, 3]), DARK, { light: 0.5, outer: 2 }),
    pane(ellipse(0, 4, 7, 7), "#ffc23e", { outer: 4 }),
    pane([70, -34, 80, -14, 74, -4, 64, -8, 62, -18], "#8cd4ff", {
      light: 1.4,
      outer: 5,
    }),
  ],
}
